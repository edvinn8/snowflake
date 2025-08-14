const { mouse, Point, Button, screen } = require('@nut-tree-fork/nut-js')

class AutoClicker {
  constructor() {
    this.isRunning = false
    this.intervalId = null
    this.lastMousePosition = null
    this.lastPositionCheckTime = null
    this.config = {
      x: 100,
      y: 100,
      interval: 1000, // milliseconds
      button: 'left', // 'left', 'right', or 'middle'
      safetyDelay: 30000, // milliseconds to check for cursor movement before clicking
      tolerance: 5 // pixel tolerance for cursor movement detection
    }
  }

  /**
   * Configure the auto-clicker settings
   * @param {number} x - X coordinate to click
   * @param {number} y - Y coordinate to click
   * @param {number} interval - Interval between clicks in milliseconds
   * @param {string} button - Mouse button to click ('left', 'right', 'middle')
   * @param {number} safetyDelay - Time to check for cursor movement before clicking (ms)
   * @param {number} tolerance - Pixel tolerance for cursor movement detection
   */
  configure(
    x,
    y,
    interval = 1000,
    button = 'left',
    safetyDelay = 30000,
    tolerance = 5
  ) {
    this.config.x = x
    this.config.y = y
    this.config.interval = interval
    this.config.button = button
    this.config.safetyDelay = safetyDelay
    this.config.tolerance = tolerance

    console.log(`[${new Date().toLocaleTimeString()}] Auto-clicker configured:`)
    console.log(`[${new Date().toLocaleTimeString()}]   Position: (${x}, ${y})`)
    console.log(
      `[${new Date().toLocaleTimeString()}]   Interval: ${interval}ms`
    )
    console.log(`[${new Date().toLocaleTimeString()}]   Button: ${button}`)
    console.log(
      `[${new Date().toLocaleTimeString()}]   Safety delay: ${safetyDelay}ms`
    )
    console.log(
      `[${new Date().toLocaleTimeString()}]   Movement tolerance: ${tolerance}px`
    )
  }

  /**
   * Start the auto-clicking
   */
  async start() {
    if (this.isRunning) {
      console.log(
        `[${new Date().toLocaleTimeString()}] Auto-clicker is already running!`
      )
      return
    }

    console.log(`[${new Date().toLocaleTimeString()}] Starting auto-clicker...`)
    console.log(`[${new Date().toLocaleTimeString()}] Press Ctrl+C to stop`)

    this.isRunning = true

    // Initialize cursor position tracking
    await this.initializeCursorTracking()

    // Perform the first click immediately (after safety check)
    await this.performClick()

    // Set up the interval for subsequent clicks
    this.intervalId = setInterval(async () => {
      await this.performClick()
    }, this.config.interval)
  }

  /**
   * Stop the auto-clicking
   */
  stop() {
    if (!this.isRunning) {
      console.log(
        `[${new Date().toLocaleTimeString()}] Auto-clicker is not running!`
      )
      return
    }

    console.log(`[${new Date().toLocaleTimeString()}] Stopping auto-clicker...`)
    this.isRunning = false

    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  /**
   * Initialize cursor position tracking
   */
  async initializeCursorTracking() {
    try {
      this.lastMousePosition = await mouse.getPosition()
      this.lastPositionCheckTime = Date.now()
      console.log(
        `[${new Date().toLocaleTimeString()}] Initial cursor position: (${
          this.lastMousePosition.x
        }, ${this.lastMousePosition.y})`
      )
    } catch (error) {
      console.error(
        `[${new Date().toLocaleTimeString()}] Error initializing cursor tracking:`,
        error.message
      )
    }
  }

  /**
   * Check if the cursor has moved recently
   * @returns {Promise<boolean>} True if cursor was stable, false if it moved
   */
  async isCursorStable() {
    try {
      const currentPosition = await mouse.getPosition()
      const currentTime = Date.now()

      // Calculate distance moved
      const distance = Math.sqrt(
        Math.pow(currentPosition.x - this.lastMousePosition.x, 2) +
          Math.pow(currentPosition.y - this.lastMousePosition.y, 2)
      )

      // If cursor moved beyond tolerance, update tracking and return false
      if (distance > this.config.tolerance) {
        this.lastMousePosition = currentPosition
        this.lastPositionCheckTime = currentTime
        console.log(
          `[${new Date().toLocaleTimeString()}] Cursor moved to (${
            currentPosition.x
          }, ${currentPosition.y}) - skipping click`
        )
        return false
      }

      // Check if enough time has passed since last movement
      const timeSinceLastMovement = currentTime - this.lastPositionCheckTime
      if (timeSinceLastMovement < this.config.safetyDelay) {
        console.log(
          `[${new Date().toLocaleTimeString()}] Cursor stable but safety delay not met (${timeSinceLastMovement}ms < ${
            this.config.safetyDelay
          }ms) - skipping click`
        )
        return false
      }

      return true
    } catch (error) {
      console.error(
        `[${new Date().toLocaleTimeString()}] Error checking cursor stability:`,
        error.message
      )
      return false
    }
  }

  /**
   * Perform a single click at the configured coordinates
   */
  async performClick() {
    try {
      // Check if cursor is stable before clicking
      const isStable = await this.isCursorStable()
      if (!isStable) {
        console.log(
          `[${new Date().toLocaleTimeString()}] Cursor not stable, yielding! Your controls!`
        )
        return // Skip this click
      }

      // Move mouse to the specified position
      const point = new Point(this.config.x, this.config.y)
      await mouse.setPosition(point)

      // Perform the click
      const buttonMap = {
        left: Button.LEFT,
        right: Button.RIGHT,
        middle: Button.MIDDLE
      }
      await mouse.click(buttonMap[this.config.button])

      this.lastMousePosition = point // Update last position after click

      const timestamp = new Date().toLocaleTimeString()
      console.log(
        `[${timestamp}] Clicked at (${this.config.x}, ${this.config.y})`
      )
    } catch (error) {
      console.error(
        `[${new Date().toLocaleTimeString()}] Error performing click:`,
        error.message
      )
    }
  }

  /**
   * Get current mouse position (utility function)
   */
  static async getCurrentMousePosition() {
    try {
      const pos = await mouse.getPosition()
      console.log(
        `[${new Date().toLocaleTimeString()}] Current mouse position: (${
          pos.x
        }, ${pos.y})`
      )
      return pos
    } catch (error) {
      console.error(
        `[${new Date().toLocaleTimeString()}] Error getting mouse position:`,
        error.message
      )
    }
  }

  /**
   * Get screen size (utility function)
   */
  static async getScreenSize() {
    try {
      const size = await screen.width()
      const height = await screen.height()
      console.log(
        `[${new Date().toLocaleTimeString()}] Screen size: ${size}x${height}`
      )
      return { width: size, height: height }
    } catch (error) {
      console.error(
        `[${new Date().toLocaleTimeString()}] Error getting screen size:`,
        error.message
      )
    }
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log(
    `\n[${new Date().toLocaleTimeString()}] Received SIGINT. Shutting down gracefully...`
  )
  if (global.autoClicker && global.autoClicker.isRunning) {
    global.autoClicker.stop()
  }
  process.exit(0)
})

// Example usage
async function main() {
  const clicker = new AutoClicker()
  global.autoClicker = clicker // Make it accessible for cleanup

  // Parse command line arguments
  const args = process.argv.slice(2)

  if (args.length === 0) {
    console.log('Auto-Clicker Usage:')
    console.log(
      'node index.js <x> <y> [interval] [button] [safetyDelay] [tolerance]'
    )
    console.log('')
    console.log('Parameters:')
    console.log('  x           - X coordinate to click')
    console.log('  y           - Y coordinate to click')
    console.log(
      '  interval    - Time between clicks in milliseconds (default: 1000)'
    )
    console.log(
      '  button      - Mouse button: left, right, or middle (default: left)'
    )
    console.log(
      '  safetyDelay - Time cursor must be stable before clicking in ms (default: 30000)'
    )
    console.log(
      '  tolerance   - Pixel tolerance for cursor movement detection (default: 5)'
    )
    console.log('')
    console.log('Examples:')
    console.log(
      '  node index.js 500 300                    # Click at (500,300) every 1s, 2s safety delay'
    )
    console.log(
      '  node index.js 500 300 2000               # Click at (500,300) every 2s, 2s safety delay'
    )
    console.log(
      '  node index.js 500 300 1000 right         # Right-click every 1s, 2s safety delay'
    )
    console.log(
      '  node index.js 500 300 1000 left 3000     # Click every 1s, 3s safety delay'
    )
    console.log(
      '  node index.js 500 300 1000 left 2000 10  # Click every 1s, 2s safety, 10px tolerance'
    )
    console.log('')
    console.log('Utility commands:')
    console.log(
      '  node index.js --mouse-pos       # Get current mouse position'
    )
    console.log('  node index.js --screen-size     # Get screen size')
    return
  }

  // Handle utility commands
  if (args[0] === '--mouse-pos') {
    await AutoClicker.getCurrentMousePosition()
    return
  }

  if (args[0] === '--screen-size') {
    await AutoClicker.getScreenSize()
    return
  }

  // Parse coordinates and settings
  const x = parseInt(args[0])
  const y = parseInt(args[1])
  const interval = args[2] ? parseInt(args[2]) : 1000
  const button = args[3] || 'left'
  const safetyDelay = args[4] ? parseInt(args[4]) : 30000
  const tolerance = args[5] ? parseInt(args[5]) : 5

  // Validate input
  if (isNaN(x) || isNaN(y)) {
    console.error(
      `[${new Date().toLocaleTimeString()}] Error: X and Y coordinates must be valid numbers`
    )
    return
  }

  if (isNaN(interval) || interval < 100) {
    console.error(
      `[${new Date().toLocaleTimeString()}] Error: Interval must be a number >= 100 milliseconds`
    )
    return
  }

  if (!['left', 'right', 'middle'].includes(button)) {
    console.error(
      `[${new Date().toLocaleTimeString()}] Error: Button must be "left", "right", or "middle"`
    )
    return
  }

  if (isNaN(safetyDelay) || safetyDelay < 0) {
    console.error(
      `[${new Date().toLocaleTimeString()}] Error: Safety delay must be a number >= 0 milliseconds`
    )
    return
  }

  if (isNaN(tolerance) || tolerance < 0) {
    console.error(
      `[${new Date().toLocaleTimeString()}] Error: Tolerance must be a number >= 0 pixels`
    )
    return
  }

  // Configure and start the auto-clicker
  clicker.configure(x, y, interval, button, safetyDelay, tolerance)

  // Add a small delay before starting to allow user to move focus if needed
  console.log(`[${new Date().toLocaleTimeString()}] Starting in 3 seconds...`)
  setTimeout(async () => {
    await clicker.start()
  }, 3000)
}

// Export for use as module
module.exports = AutoClicker

// Run if this file is executed directly
if (require.main === module) {
  main()
}