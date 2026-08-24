import Cocoa
import WebKit
import Carbon

// Native Drag View overlay that receives Cocoa mouse events directly
class TitlebarDragView: NSView {
    override func mouseDown(with event: NSEvent) {
        self.window?.performDrag(with: event)
    }

    override func mouseDragged(with event: NSEvent) {
        self.window?.performDrag(with: event)
    }
}

class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKUIDelegate, NSWindowDelegate {
    var window: NSWindow!
    var statusItem: NSStatusItem!
    var webView: WKWebView!
    var dragOverlayView: TitlebarDragView!
    var hotKeyRef: EventHotKeyRef?

    var popover: NSPopover!
    var popoverWebView: WKWebView!

    func applicationDidFinishLaunching(_ aNotification: Notification) {
        // Set standard app activation policy for Dock & Foreground display
        NSApp.setActivationPolicy(.regular)

        // Set application icon programmatically from bundle resources
        if let iconPath = Bundle.main.path(forResource: "AppIcon", ofType: "icns"),
           let iconImg = NSImage(contentsOfFile: iconPath) {
            NSApp.applicationIconImage = iconImg
        }

        // Setup Main Top-Left Application Menu (Next to  Apple logo)
        setupMainMenu()

        // Setup Menu Bar Popover & Status Item
        setupPopover()
        setupStatusBarItem()

        // Window configuration (2-column layout)
        let windowWidth: CGFloat = 860
        let windowHeight: CGFloat = 640
        
        let screenSize = NSScreen.main?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1400, height: 900)
        let windowRect = NSRect(
            x: (screenSize.width - windowWidth) / 2 + screenSize.origin.x,
            y: (screenSize.height - windowHeight) / 2 + screenSize.origin.y,
            width: windowWidth,
            height: windowHeight
        )

        window = NSWindow(
            contentRect: windowRect,
            styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
            backing: .buffered,
            defer: false
        )

        window.title = "PromptVault & Snippet Deck"
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        window.isMovableByWindowBackground = false
        window.backgroundColor = NSColor(red: 0.04, green: 0.04, blue: 0.05, alpha: 1.0)
        window.level = .normal
        window.collectionBehavior = [.fullScreenPrimary, .managed]
        window.delegate = self

        // Set adequate minimum window size constraints (820x580)
        window.minSize = NSSize(width: 820, height: 580)

        // WebKit Configuration
        let config = WKWebViewConfiguration()
        let prefs = WKPreferences()
        prefs.javaScriptCanOpenWindowsAutomatically = true
        config.preferences = prefs
        
        // Native Message Handlers
        config.userContentController.add(self, name: "copyToClipboard")
        config.userContentController.add(self, name: "exportVault")
        config.userContentController.add(self, name: "importVault")

        let contentView = window.contentView!
        webView = WKWebView(frame: contentView.bounds, configuration: config)
        webView.autoresizingMask = [.width, .height]
        webView.setValue(false, forKey: "drawsBackground")
        webView.uiDelegate = self

        contentView.addSubview(webView)

        // Create Native Drag Overlay View ONLY at top 26px margin to prevent intercepting header button clicks
        let topDragHeight: CGFloat = 26
        let dragFrame = NSRect(
            x: 80,
            y: contentView.bounds.height - topDragHeight,
            width: contentView.bounds.width - 80,
            height: topDragHeight
        )
        dragOverlayView = TitlebarDragView(frame: dragFrame)
        dragOverlayView.autoresizingMask = [.width, .minYMargin]
        
        contentView.addSubview(dragOverlayView, positioned: .above, relativeTo: webView)

        // Locate index.html inside App Bundle Resources or fallback to current directory
        let bundle = Bundle.main
        var srcDir: URL
        var htmlPath: URL

        if let resURL = bundle.resourceURL, FileManager.default.fileExists(atPath: resURL.appendingPathComponent("src/index.html").path) {
            srcDir = resURL.appendingPathComponent("src")
            htmlPath = srcDir.appendingPathComponent("index.html")
        } else {
            let currentDir = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
            srcDir = currentDir.appendingPathComponent("src")
            htmlPath = currentDir.appendingPathComponent("index.html")
        }

        webView.loadFileURL(htmlPath, allowingReadAccessTo: srcDir)

        showWindow()

        // Register Global HotKey (Cmd + Shift + P)
        registerGlobalHotKey()

        // Explicit Local Monitor for Cmd + Q Quit
        NSEvent.addLocalMonitorForEvents(matching: .keyDown) { event in
            if event.modifierFlags.contains(.command) && event.charactersIgnoringModifiers == "q" {
                NSApp.terminate(nil)
                return nil
            }
            return event
        }
    }

    func setupPopover() {
        popover = NSPopover()
        popover.contentSize = NSSize(width: 390, height: 305)
        popover.behavior = .transient
        popover.animates = true

        let config = WKWebViewConfiguration()
        let prefs = WKPreferences()
        prefs.javaScriptCanOpenWindowsAutomatically = true
        config.preferences = prefs

        config.userContentController.add(self, name: "copyToClipboard")
        config.userContentController.add(self, name: "closePopover")
        config.userContentController.add(self, name: "openMainAppWithVars")

        let popoverViewController = NSViewController()
        popoverWebView = WKWebView(frame: NSRect(x: 0, y: 0, width: 390, height: 305), configuration: config)
        popoverWebView.setValue(false, forKey: "drawsBackground")
        popoverWebView.uiDelegate = self

        popoverViewController.view = popoverWebView
        popover.contentViewController = popoverViewController

        let bundle = Bundle.main
        var srcDir: URL
        var htmlPath: URL

        if let resURL = bundle.resourceURL, FileManager.default.fileExists(atPath: resURL.appendingPathComponent("src/popup.html").path) {
            srcDir = resURL.appendingPathComponent("src")
            htmlPath = srcDir.appendingPathComponent("popup.html")
        } else {
            let currentDir = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
            srcDir = currentDir.appendingPathComponent("src")
            htmlPath = currentDir.appendingPathComponent("popup.html")
        }

        popoverWebView.loadFileURL(htmlPath, allowingReadAccessTo: srcDir)
    }

    // Top-Right Tray Box Icon: Opens Quick Search Popover Widget
    func setupStatusBarItem() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        if let button = statusItem.button {
            if #available(macOS 11.0, *) {
                let image = NSImage(systemSymbolName: "shippingbox.fill", accessibilityDescription: "PromptVault Quick Search Widget")
                image?.isTemplate = true
                button.image = image
            } else {
                button.title = "📦"
            }
            button.action = #selector(togglePopover(_:))
            button.target = self
        }
    }

    @objc func togglePopover(_ sender: AnyObject?) {
        if let button = statusItem.button {
            if popover.isShown {
                popover.performClose(sender)
            } else {
                popover.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
                if let popoverWindow = popover.contentViewController?.view.window {
                    popoverWindow.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
                    popoverWindow.level = .popUpMenu
                    popoverWindow.makeKey()
                }
                popoverWebView.evaluateJavaScript("if (typeof focusSearch === 'function') focusSearch();", completionHandler: nil)
            }
        }
    }

    // Top-Left Application Menu (Next to  Apple Logo)
    func setupMainMenu() {
        let mainMenu = NSMenu()
        
        let appMenuItem = NSMenuItem()
        mainMenu.addItem(appMenuItem)

        let appMenu = NSMenu(title: "PromptVault")
        
        let newPromptItem = NSMenuItem(title: "New Prompt", action: #selector(menuBarNewPrompt), keyEquivalent: "n")
        newPromptItem.target = self
        appMenu.addItem(newPromptItem)

        let exportItem = NSMenuItem(title: "Export Vault...", action: #selector(menuBarExport), keyEquivalent: "e")
        exportItem.target = self
        appMenu.addItem(exportItem)

        let importItem = NSMenuItem(title: "Import Vault...", action: #selector(menuBarImport), keyEquivalent: "i")
        importItem.target = self
        appMenu.addItem(importItem)

        let clearItem = NSMenuItem(title: "Clear All Prompts...", action: #selector(menuBarClearAll), keyEquivalent: "")
        clearItem.target = self
        appMenu.addItem(clearItem)

        appMenu.addItem(NSMenuItem.separator())

        let quitMenuItem = NSMenuItem(title: "Quit PromptVault", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        quitMenuItem.keyEquivalentModifierMask = .command
        appMenu.addItem(quitMenuItem)

        appMenuItem.submenu = appMenu
        NSApp.mainMenu = mainMenu
    }

    @objc func menuBarNewPrompt() {
        showWindow()
        webView.evaluateJavaScript("if (typeof openEditModal === 'function') openEditModal(null);", completionHandler: nil)
    }

    @objc func menuBarExport() {
        showWindow()
        webView.evaluateJavaScript("if (typeof exportVaultJSON === 'function') exportVaultJSON();", completionHandler: nil)
    }

    @objc func menuBarImport() {
        showWindow()
        handleNativeImport()
    }

    @objc func menuBarClearAll() {
        showWindow()
        let js = """
        if (confirm('Are you sure you want to clear all prompts from the vault?')) {
            prompts = [];
            savePrompts();
            renderSidebarTags();
            render();
            if (typeof showToast === 'function') showToast('Vault Cleared');
        }
        """
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    @objc func menuBarSearch() {
        showWindow()
        let js = "const s = document.getElementById('search-input'); if (s) { s.focus(); s.select(); }"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    // Intercept Window Close so clicking red close button hides instead of destroying window
    func windowShouldClose(_ sender: NSWindow) -> Bool {
        sender.orderOut(nil)
        return false
    }

    func windowWillEnterFullScreen(_ notification: Notification) {
        webView?.evaluateJavaScript("document.body.classList.add('is-fullscreen');", completionHandler: nil)
    }

    func windowWillExitFullScreen(_ notification: Notification) {
        webView?.evaluateJavaScript("document.body.classList.remove('is-fullscreen');", completionHandler: nil)
    }

    // Native WKUIDelegate File Open Panel Handler for <input type="file">
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let openPanel = NSOpenPanel()
        openPanel.title = "Import Vault JSON"
        openPanel.canChooseFiles = true
        openPanel.canChooseDirectories = false
        openPanel.allowsMultipleSelection = false
        openPanel.allowedFileTypes = ["json"]
        openPanel.level = .floating
        openPanel.beginSheetModal(for: self.window) { result in
            if result == .OK {
                completionHandler(openPanel.urls)
            } else {
                completionHandler(nil)
            }
        }
    }

    // WKUIDelegate to support JavaScript confirm() and alert()
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let alert = NSAlert()
        alert.messageText = "Confirm Action"
        alert.informativeText = message
        alert.addButton(withTitle: "Delete")
        alert.addButton(withTitle: "Cancel")
        alert.beginSheetModal(for: self.window) { response in
            completionHandler(response == .alertFirstButtonReturn)
        }
    }

    func registerGlobalHotKey() {
        let hotKeyID = EventHotKeyID(signature: OSType(1111), id: UInt32(1))
        let modifiers = UInt32(cmdKey | shiftKey)
        let status = RegisterEventHotKey(UInt32(35), modifiers, hotKeyID, GetApplicationEventTarget(), 0, &hotKeyRef)
        
        if status == noErr {
            var eventSpec = EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
            InstallEventHandler(GetApplicationEventTarget(), { (nextHandler, theEvent, userData) -> OSStatus in
                DispatchQueue.main.async {
                    if let appDelegate = NSApp.delegate as? AppDelegate {
                        appDelegate.togglePopover(nil)
                    }
                }
                return noErr
            }, 1, &eventSpec, nil, nil)
        }
    }

    @objc func toggleWindow() {
        if window.isVisible {
            window.orderOut(nil)
        } else {
            showWindow()
        }
    }

    func showWindow() {
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        showWindow()
        return true
    }

    // Script Message Handler for Clipboard & Native File Export / Import / Popover
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "copyToClipboard", let text = message.body as? String {
            let pasteboard = NSPasteboard.general
            pasteboard.clearContents()
            pasteboard.setString(text, forType: .string)
        } else if message.name == "exportVault", let jsonString = message.body as? String {
            handleNativeExport(jsonString: jsonString)
        } else if message.name == "importVault" {
            handleNativeImport()
        } else if message.name == "closePopover" {
            DispatchQueue.main.async {
                self.popover.performClose(nil)
            }
        } else if message.name == "openMainAppWithVars", let promptId = message.body as? String {
            DispatchQueue.main.async {
                self.popover.performClose(nil)
                self.showWindow()
                let js = "if (typeof openVarModalById === 'function') openVarModalById('\(promptId)');"
                self.webView.evaluateJavaScript(js, completionHandler: nil)
            }
        }
    }

    func handleNativeExport(jsonString: String) {
        DispatchQueue.main.async {
            let savePanel = NSSavePanel()
            savePanel.title = "Export Vault JSON"
            savePanel.nameFieldStringValue = "promptvault_export.json"
            savePanel.allowedFileTypes = ["json"]
            savePanel.level = .floating
            
            savePanel.beginSheetModal(for: self.window) { result in
                if result == .OK, let url = savePanel.url {
                    try? jsonString.write(to: url, atomically: true, encoding: .utf8)
                    let js = "if (typeof showToast === 'function') showToast('Vault Exported Successfully!');"
                    self.webView.evaluateJavaScript(js, completionHandler: nil)
                }
            }
        }
    }

    func handleNativeImport() {
        DispatchQueue.main.async {
            let openPanel = NSOpenPanel()
            openPanel.title = "Import Vault JSON"
            openPanel.canChooseFiles = true
            openPanel.canChooseDirectories = false
            openPanel.allowsMultipleSelection = false
            openPanel.allowedFileTypes = ["json"]
            openPanel.level = .floating
            
            openPanel.beginSheetModal(for: self.window) { result in
                if result == .OK, let url = openPanel.url, let content = try? String(contentsOf: url, encoding: .utf8) {
                    let escapedContent = content.replacingOccurrences(of: "\\", with: "\\\\")
                        .replacingOccurrences(of: "`", with: "\\`")
                        .replacingOccurrences(of: "$", with: "\\$")
                    let js = "if (typeof loadNativeImportJSON === 'function') loadNativeImportJSON(`\(escapedContent)`);"
                    self.webView.evaluateJavaScript(js, completionHandler: nil)
                }
            }
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        return false
    }
}

// Entry Point
let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.run()
