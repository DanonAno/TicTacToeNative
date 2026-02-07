#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(GameStorageModule, NSObject)

RCT_EXTERN_METHOD(saveGameResult:(NSString *)playerName
                  result:(NSString *)result
                  duration:(double)duration
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(getLeaderboard:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(getPlayerStats:(NSString *)playerName
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
