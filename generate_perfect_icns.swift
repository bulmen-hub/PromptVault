import Cocoa
import CoreGraphics

func drawWireframeBox(in context: CGContext, width: CGFloat, height: CGFloat) {
    let nsContext = NSGraphicsContext(cgContext: context, flipped: false)
    NSGraphicsContext.current = nsContext
    
    let rect = CGRect(x: 0, y: 0, width: width, height: height)
    let inset: CGFloat = width * 0.03
    
    // 1. Dark Pitch-Black Background
    let bgPath = NSBezierPath(roundedRect: rect.insetBy(dx: inset, dy: inset), xRadius: width * 0.22, yRadius: width * 0.22)
    let bgGradient = NSGradient(starting: NSColor(red: 0.03, green: 0.03, blue: 0.04, alpha: 1.0),
                                ending: NSColor(red: 0.07, green: 0.07, blue: 0.09, alpha: 1.0))!
    bgGradient.draw(in: bgPath, angle: -45.0)
    
    NSColor(red: 0.18, green: 0.18, blue: 0.22, alpha: 0.8).setStroke()
    bgPath.lineWidth = width * 0.006
    bgPath.stroke()
    
    // 2. 3D Isometric Wireframe Box (Pure White Edges)
    let cx: CGFloat = width / 2.0
    let cy: CGFloat = height * 0.49
    let w: CGFloat = width * 0.26 // box width
    let h: CGFloat = height * 0.145 // isometric tilt
    let boxH: CGFloat = height * 0.29 // box height
    
    let pTop = CGPoint(x: cx, y: cy + boxH / 2 + h)
    let pRight = CGPoint(x: cx + w, y: cy + boxH / 2)
    let pCenter = CGPoint(x: cx, y: cy + boxH / 2 - h)
    let pLeft = CGPoint(x: cx - w, y: cy + boxH / 2)
    
    let pBottomRight = CGPoint(x: cx + w, y: cy - boxH / 2)
    let pBottomCenter = CGPoint(x: cx, y: cy - boxH / 2 - h)
    let pBottomLeft = CGPoint(x: cx - w, y: cy - boxH / 2)
    
    let mainEdges = NSBezierPath()
    
    // Top Rhombus Face Edges
    mainEdges.move(to: pTop)
    mainEdges.line(to: pRight)
    mainEdges.line(to: pCenter)
    mainEdges.line(to: pLeft)
    mainEdges.line(to: pTop)
    
    // Closed Box Top Flap Seam Line
    let pFlap1 = CGPoint(x: (pTop.x + pLeft.x) / 2, y: (pTop.y + pLeft.y) / 2)
    let pFlap2 = CGPoint(x: (pRight.x + pCenter.x) / 2, y: (pRight.y + pCenter.y) / 2)
    mainEdges.move(to: pFlap1)
    mainEdges.line(to: pFlap2)
    
    // Vertical Front Pillars
    mainEdges.move(to: pLeft)
    mainEdges.line(to: pBottomLeft)
    
    mainEdges.move(to: pCenter)
    mainEdges.line(to: pBottomCenter)
    
    mainEdges.move(to: pRight)
    mainEdges.line(to: pBottomRight)
    
    // Bottom Front Edges
    mainEdges.move(to: pBottomLeft)
    mainEdges.line(to: pBottomCenter)
    mainEdges.line(to: pBottomRight)
    
    NSColor.white.setStroke()
    mainEdges.lineWidth = width * 0.022
    mainEdges.lineCapStyle = .round
    mainEdges.lineJoinStyle = .round
    mainEdges.stroke()
}

func renderPNG(width: Int, height: Int, filename: String) {
    let colorSpace = CGColorSpace(name: CGColorSpace.sRGB)!
    guard let context = CGContext(data: nil,
                                  width: width,
                                  height: height,
                                  bitsPerComponent: 8,
                                  bytesPerRow: 0,
                                  space: colorSpace,
                                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else {
        print("Failed to create CGContext for \(filename)")
        return
    }
    
    drawWireframeBox(in: context, width: CGFloat(width), height: CGFloat(height))
    
    if let cgImage = context.makeImage() {
        let bitmap = NSBitmapImageRep(cgImage: cgImage)
        if let pngData = bitmap.representation(using: .png, properties: [:]) {
            let url = URL(fileURLWithPath: filename)
            try? pngData.write(to: url)
        }
    }
}

func generateAllIconsetFiles() {
    let fileManager = FileManager.default
    let iconsetDir = "AppIcon.iconset"
    try? fileManager.removeItem(atPath: iconsetDir)
    try? fileManager.createDirectory(atPath: iconsetDir, withIntermediateDirectories: true, attributes: nil)
    
    let specs: [(Int, Int, String)] = [
        (16, 16, "icon_16x16.png"),
        (32, 32, "icon_16x16@2x.png"),
        (32, 32, "icon_32x32.png"),
        (64, 64, "icon_32x32@2x.png"),
        (128, 128, "icon_128x128.png"),
        (256, 256, "icon_128x128@2x.png"),
        (256, 256, "icon_256x256.png"),
        (512, 512, "icon_256x256@2x.png"),
        (512, 512, "icon_512x512.png"),
        (1024, 1024, "icon_512x512@2x.png")
    ]
    
    for (w, h, name) in specs {
        renderPNG(width: w, height: h, filename: "\(iconsetDir)/\(name)")
    }
    print("Successfully generated all 10 PNG iconset files cleanly with sRGB CGContext")
}

generateAllIconsetFiles()
