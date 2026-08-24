import Cocoa
import CoreGraphics

func createWireframeWhiteBoxIcon() {
    let size = CGSize(width: 1024, height: 1024)
    let rect = CGRect(origin: .zero, size: size)
    
    guard let colorSpace = CGColorSpace(name: CGColorSpace.sRGB),
          let context = CGContext(data: nil,
                                  width: Int(size.width),
                                  height: Int(size.height),
                                  bitsPerComponent: 8,
                                  bytesPerRow: 0,
                                  space: colorSpace,
                                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else {
        print("Failed to create CGContext")
        return
    }
    
    let nsContext = NSGraphicsContext(cgContext: context, flipped: false)
    NSGraphicsContext.current = nsContext
    
    // 1. Pitch-Black Background Squircle
    let bgPath = NSBezierPath(roundedRect: rect.insetBy(dx: 32, dy: 32), xRadius: 220, yRadius: 220)
    let bgGradient = NSGradient(starting: NSColor(red: 0.03, green: 0.03, blue: 0.04, alpha: 1.0),
                                ending: NSColor(red: 0.07, green: 0.07, blue: 0.09, alpha: 1.0))!
    bgGradient.draw(in: bgPath, angle: -45.0)
    
    // Subtle Dark Border
    NSColor(red: 0.18, green: 0.18, blue: 0.22, alpha: 0.8).setStroke()
    bgPath.lineWidth = 6
    bgPath.stroke()
    
    // 2. 3D Isometric Wireframe Closed Box (No Deep Back Edges, Top Seam Line Included)
    let cx: CGFloat = 512
    let cy: CGFloat = 505
    let w: CGFloat = 265
    let h: CGFloat = 150
    let boxH: CGFloat = 300
    
    let pTop = CGPoint(x: cx, y: cy + boxH / 2 + h)
    let pRight = CGPoint(x: cx + w, y: cy + boxH / 2)
    let pCenter = CGPoint(x: cx, y: cy + boxH / 2 - h)
    let pLeft = CGPoint(x: cx - w, y: cy + boxH / 2)
    
    let pBottomRight = CGPoint(x: cx + w, y: cy - boxH / 2)
    let pBottomCenter = CGPoint(x: cx, y: cy - boxH / 2 - h)
    let pBottomLeft = CGPoint(x: cx - w, y: cy - boxH / 2)
    
    // Main Solid White Edges Path
    let mainEdges = NSBezierPath()
    
    // Top Rhombus Face Edges
    mainEdges.move(to: pTop)
    mainEdges.line(to: pRight)
    mainEdges.line(to: pCenter)
    mainEdges.line(to: pLeft)
    mainEdges.line(to: pTop)
    
    // Closed Box Top Flap Seam Line (Line across top face)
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
    
    // Draw Solid White Lines
    NSColor.white.setStroke()
    mainEdges.lineWidth = 22
    mainEdges.lineCapStyle = .round
    mainEdges.lineJoinStyle = .round
    mainEdges.stroke()
    
    // 3. Save CGImage to PNG
    if let cgImage = context.makeImage() {
        let bitmap = NSBitmapImageRep(cgImage: cgImage)
        if let pngData = bitmap.representation(using: .png, properties: [:]) {
            let url = URL(fileURLWithPath: "icon_1024.png")
            try? pngData.write(to: url)
            print("Successfully created closed 1024x1024 white-wireframe box icon at icon_1024.png")
        }
    }
}

createWireframeWhiteBoxIcon()
