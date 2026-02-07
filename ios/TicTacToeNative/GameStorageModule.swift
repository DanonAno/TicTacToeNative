import Foundation
import SQLite3
import React

@objc(GameStorageModule)
class GameStorageModule: NSObject {

  private var db: OpaquePointer?
  private let dbQueue = DispatchQueue(label: "com.tictactoenative.gamestorage")

  override init() {
    super.init()
    openDatabase()
    createTable()
  }

  // MARK: - Database Setup

  private func getDBPath() -> String {
    let paths = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)
    return paths[0].appendingPathComponent("game_results.sqlite").path
  }

  private func openDatabase() {
    let path = getDBPath()
    if sqlite3_open(path, &db) != SQLITE_OK {
      print("[GameStorage] Error opening database at \(path)")
    } else {
      print("[GameStorage] Database opened at \(path)")
    }
  }

  private func createTable() {
    let sql = """
      CREATE TABLE IF NOT EXISTS game_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        player_name TEXT NOT NULL,
        result TEXT NOT NULL,
        duration INTEGER NOT NULL,
        timestamp INTEGER NOT NULL
      );
    """
    var statement: OpaquePointer?
    if sqlite3_prepare_v2(db, sql, -1, &statement, nil) == SQLITE_OK {
      if sqlite3_step(statement) != SQLITE_DONE {
        print("[GameStorage] Error creating table")
      }
    }
    sqlite3_finalize(statement)
  }

  // MARK: - Required for RN Module

  @objc static func requiresMainQueueSetup() -> Bool {
    return false
  }

  // MARK: - Save Game Result

  @objc func saveGameResult(
    _ playerName: String,
    result: String,
    duration: Double,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    dbQueue.async { [weak self] in
      guard let self = self, let db = self.db else {
        reject("DB_ERROR", "Database not available", nil)
        return
      }

      let sql = "INSERT INTO game_results (player_name, result, duration, timestamp) VALUES (?, ?, ?, ?);"
      var statement: OpaquePointer?

      if sqlite3_prepare_v2(db, sql, -1, &statement, nil) == SQLITE_OK {
        let timestamp = Int64(Date().timeIntervalSince1970 * 1000)

        sqlite3_bind_text(statement, 1, (playerName as NSString).utf8String, -1, nil)
        sqlite3_bind_text(statement, 2, (result as NSString).utf8String, -1, nil)
        sqlite3_bind_int(statement, 3, Int32(duration))
        sqlite3_bind_int64(statement, 4, timestamp)

        if sqlite3_step(statement) == SQLITE_DONE {
          sqlite3_finalize(statement)
          resolve(nil)
        } else {
          let errMsg = String(cString: sqlite3_errmsg(db))
          sqlite3_finalize(statement)
          reject("INSERT_ERROR", errMsg, nil)
        }
      } else {
        let errMsg = String(cString: sqlite3_errmsg(db))
        reject("PREPARE_ERROR", errMsg, nil)
      }
    }
  }

  // MARK: - Get Leaderboard

  @objc func getLeaderboard(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    dbQueue.async { [weak self] in
      guard let self = self, let db = self.db else {
        reject("DB_ERROR", "Database not available", nil)
        return
      }

      let statsSql = """
        SELECT
          player_name,
          SUM(CASE WHEN result = 'win' THEN 1 ELSE 0 END) as total_wins,
          SUM(CASE WHEN result = 'loss' THEN 1 ELSE 0 END) as total_losses,
          SUM(CASE WHEN result = 'draw' THEN 1 ELSE 0 END) as total_draws,
          COUNT(*) as total_games
        FROM game_results
        GROUP BY player_name
        ORDER BY
          CAST(SUM(CASE WHEN result = 'win' THEN 1 ELSE 0 END) AS REAL) /
            MAX(1, SUM(CASE WHEN result = 'loss' THEN 1 ELSE 0 END)) DESC,
          SUM(CASE WHEN result = 'win' THEN 1 ELSE 0 END) DESC;
      """

      var entries: [[String: Any]] = []
      var statement: OpaquePointer?

      if sqlite3_prepare_v2(db, statsSql, -1, &statement, nil) == SQLITE_OK {
        while sqlite3_step(statement) == SQLITE_ROW {
          let name = String(cString: sqlite3_column_text(statement, 0))
          let wins = Int(sqlite3_column_int(statement, 1))
          let losses = Int(sqlite3_column_int(statement, 2))
          let draws = Int(sqlite3_column_int(statement, 3))
          let total = Int(sqlite3_column_int(statement, 4))
          let ratio = losses > 0 ? Double(wins) / Double(losses) : Double(wins)

          let streakInfo = self.calculateBestStreak(db: db, playerName: name)

          let entry: [String: Any] = [
            "playerName": name,
            "totalWins": wins,
            "totalLosses": losses,
            "totalDraws": draws,
            "winLossRatio": round(ratio * 100) / 100,
            "bestWinStreak": streakInfo.streak,
            "bestStreakDuration": streakInfo.duration,
            "totalGames": total
          ]
          entries.append(entry)
        }
      }
      sqlite3_finalize(statement)

      do {
        let jsonData = try JSONSerialization.data(withJSONObject: entries)
        let jsonString = String(data: jsonData, encoding: .utf8) ?? "[]"
        resolve(jsonString)
      } catch {
        reject("JSON_ERROR", "Failed to serialize leaderboard", error)
      }
    }
  }

  // MARK: - Get Player Stats

  @objc func getPlayerStats(
    _ playerName: String,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    dbQueue.async { [weak self] in
      guard let self = self, let db = self.db else {
        reject("DB_ERROR", "Database not available", nil)
        return
      }

      let sql = """
        SELECT
          SUM(CASE WHEN result = 'win' THEN 1 ELSE 0 END) as total_wins,
          SUM(CASE WHEN result = 'loss' THEN 1 ELSE 0 END) as total_losses,
          SUM(CASE WHEN result = 'draw' THEN 1 ELSE 0 END) as total_draws,
          COUNT(*) as total_games
        FROM game_results
        WHERE player_name = ?;
      """

      var statement: OpaquePointer?
      if sqlite3_prepare_v2(db, sql, -1, &statement, nil) == SQLITE_OK {
        sqlite3_bind_text(statement, 1, (playerName as NSString).utf8String, -1, nil)

        if sqlite3_step(statement) == SQLITE_ROW {
          let wins = Int(sqlite3_column_int(statement, 0))
          let losses = Int(sqlite3_column_int(statement, 1))
          let draws = Int(sqlite3_column_int(statement, 2))
          let total = Int(sqlite3_column_int(statement, 3))
          let ratio = losses > 0 ? Double(wins) / Double(losses) : Double(wins)

          let streakInfo = self.calculateBestStreak(db: db, playerName: playerName)

          let entry: [String: Any] = [
            "playerName": playerName,
            "totalWins": wins,
            "totalLosses": losses,
            "totalDraws": draws,
            "winLossRatio": round(ratio * 100) / 100,
            "bestWinStreak": streakInfo.streak,
            "bestStreakDuration": streakInfo.duration,
            "totalGames": total
          ]

          sqlite3_finalize(statement)

          do {
            let jsonData = try JSONSerialization.data(withJSONObject: entry)
            let jsonString = String(data: jsonData, encoding: .utf8) ?? "{}"
            resolve(jsonString)
          } catch {
            reject("JSON_ERROR", "Failed to serialize stats", error)
          }
        } else {
          sqlite3_finalize(statement)
          resolve("{}")
        }
      } else {
        let errMsg = String(cString: sqlite3_errmsg(db))
        reject("PREPARE_ERROR", errMsg, nil)
      }
    }
  }

  // MARK: - Streak Calculation

  private func calculateBestStreak(
    db: OpaquePointer,
    playerName: String
  ) -> (streak: Int, duration: Int) {
    let sql = """
      SELECT result, duration FROM game_results
      WHERE player_name = ?
      ORDER BY timestamp ASC;
    """

    var statement: OpaquePointer?
    var bestStreak = 0
    var bestStreakDuration = 0
    var currentStreak = 0
    var currentStreakDuration = 0

    if sqlite3_prepare_v2(db, sql, -1, &statement, nil) == SQLITE_OK {
      sqlite3_bind_text(statement, 1, (playerName as NSString).utf8String, -1, nil)

      while sqlite3_step(statement) == SQLITE_ROW {
        let result = String(cString: sqlite3_column_text(statement, 0))
        let duration = Int(sqlite3_column_int(statement, 1))

        if result == "win" {
          currentStreak += 1
          currentStreakDuration += duration

          if currentStreak > bestStreak {
            bestStreak = currentStreak
            bestStreakDuration = currentStreakDuration
          }
        } else {
          currentStreak = 0
          currentStreakDuration = 0
        }
      }
    }
    sqlite3_finalize(statement)

    return (streak: bestStreak, duration: bestStreakDuration)
  }

  deinit {
    if let db = db {
      sqlite3_close(db)
    }
  }
}
