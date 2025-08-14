# ❄️ Snowflake ❄️ Auto-Clicker Node.js App

A simple Node.js application that performs automated mouse clicks at specified coordinates with configurable intervals.

## Features

- Click at any screen coordinate
- Configurable click interval
- Support for left, right, and middle mouse buttons
- Command-line interface
- Graceful shutdown with Ctrl+C
- Utility functions to get current mouse position and screen size

## Installation

1. Clone or download this project
2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Basic Usage

```bash
node index.js <x> <y> [interval] [button]
```

### Parameters

- `x` - X coordinate to click (required)
- `y` - Y coordinate to click (required)
- `interval` - Time between clicks in milliseconds (optional, default: 1000)
- `button` - Mouse button: `left`, `right`, or `middle` (optional, default: left)

### Examples

Click at coordinate (500, 300) every 1 second:

```bash
node index.js 500 300
```

Click at coordinate (500, 300) every 2 seconds:

```bash
node index.js 500 300 2000
```

Right-click at coordinate (500, 300) every 1 second:

```bash
node index.js 500 300 1000 right
```

### Utility Commands

Get current mouse position:

```bash
node index.js --mouse-pos
```

Get screen size:

```bash
node index.js --screen-size
```

### Using npm scripts

Start with npm:

```bash
npm start 500 300 1000
```

## How to Stop

Press `Ctrl+C` to stop the auto-clicker gracefully.

## Requirements

- Node.js (version 14 or higher recommended)
- The `@nut-tree-fork/nut-js` library may require additional system permissions:
  - **macOS**: Accessibility permissions (will be prompted automatically)
  - **Windows**: May require additional permissions for automation
  - **Linux**: X11 development libraries may be needed

## Platform Support

This application works on:

- Windows
- macOS
- Linux

## Important Notes

- **Permissions**: On macOS, you will be prompted to grant accessibility permissions when first running the app
- **Safety**: Always test with safe coordinates first
- **Performance**: Minimum interval is 100ms to prevent system overload
- **Focus**: The application will click regardless of which window has focus
- **3-Second Delay**: The app waits 3 seconds before starting to allow you to position windows

## Troubleshooting

### macOS Permission Issues

If you get permission errors on macOS:

1. The app will automatically prompt for accessibility permissions
2. Go to System Preferences → Security & Privacy → Privacy → Accessibility
3. Add Terminal or your code editor to the list of allowed applications
4. You may need to restart the terminal after granting permissions

### Installation Issues

If `npm install` fails:

1. Make sure you have Node.js 14 or higher installed
2. Try clearing npm cache: `npm cache clean --force`
3. Delete `node_modules` and `package-lock.json`, then run `npm install` again

### Linux Dependencies

On Linux, you may need to install additional packages:

```bash
# Ubuntu/Debian
sudo apt-get install libxtst6 libxrandr2 libasound2-dev

# CentOS/RHEL/Fedora
sudo yum install libXtst libXrandr alsa-lib-devel
```

## License

MIT License