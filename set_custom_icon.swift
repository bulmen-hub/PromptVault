import Cocoa

let iconPath = "/Users/bulmen/Desktop/gumroad proj/promptvault_deck/AppIcon.icns"
let appPath = "/Users/bulmen/Desktop/gumroad proj/promptvault_deck/PromptVault.app"

if let img = NSImage(contentsOfFile: iconPath) {
    let success = NSWorkspace.shared.setIcon(img, forFile: appPath, options: [])
    print("NSWorkspace setIcon result:", success)
} else {
    print("Failed to load NSImage")
}
