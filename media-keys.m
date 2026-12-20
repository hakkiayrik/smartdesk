#import <AppKit/AppKit.h>
#import <IOKit/hidsystem/ev_keymap.h>

// Only a local launch of Muzik.command can request the macOS permission.
int main(int argc, const char *argv[]) {
  @autoreleasepool {
    if (argc != 2) return 2;
    if (!strcmp(argv[1], "permission")) return CGRequestPostEventAccess() ? 0 : 3;
    if (!strcmp(argv[1], "check")) return CGPreflightPostEventAccess() ? 0 : 3;
    int key;
    if (!strcmp(argv[1], "toggle")) key = NX_KEYTYPE_PLAY;
    else if (!strcmp(argv[1], "previous")) key = NX_KEYTYPE_REWIND;
    else if (!strcmp(argv[1], "next")) key = NX_KEYTYPE_FAST;
    else return 2;
    if (!CGPreflightPostEventAccess()) return 3;

    for (int state = NX_KEYDOWN; state <= NX_KEYUP; state++) {
      NSInteger flags = state << 8;
      NSEvent *event = [NSEvent otherEventWithType:NSEventTypeSystemDefined
          location:NSZeroPoint modifierFlags:flags timestamp:NSProcessInfo.processInfo.systemUptime
          windowNumber:0 context:nil subtype:NX_SUBTYPE_AUX_CONTROL_BUTTONS
          data1:(key << 16) | flags data2:-1];
      if (!event.CGEvent) return 4;
      CGEventPost(kCGHIDEventTap, event.CGEvent);
    }
  }
  return 0;
}
