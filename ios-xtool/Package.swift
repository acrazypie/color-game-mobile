// swift-tools-version: 5.9
// xtool build of Color Game (see docs/IOS-XTOOL.md). Not used by Xcode.
import PackageDescription

let package = Package(
    name: "ColorGame",
    platforms: [.iOS(.v15)],
    products: [
        // xtool builds the one library product as the app
        .library(name: "ColorGame", targets: ["ColorGame"]),
    ],
    dependencies: [
        // Capacitor + the plugin list, exactly as `npx cap sync ios` writes it
        // for the Xcode project, so both builds always use the same versions.
        .package(name: "CapApp-SPM", path: "../ios/App/CapApp-SPM"),
    ],
    targets: [
        .target(
            name: "ColorGame",
            dependencies: [
                .product(name: "CapApp-SPM", package: "CapApp-SPM"),
            ]
        ),
    ]
)
