# Frontend Engineering Showcase - Internship Assignment

A premium showcase web application containing three frontend interactive tasks, designed and implemented using **Vanilla HTML, CSS, and JavaScript only**, with zero external libraries or frameworks.

## Developer Info
*   **Developer Name**: Subham Kewat
*   **Role**: Frontend Developer Intern

---

## Tasks Summary

### 1. Exclusive Privileges Carousel (Task 1)
*   A pixel-perfect replica of the 3D Coverflow carousel featured on the ICICI credit card campaign page.
*   Implemented from scratch using CSS 3D perspectives and transforms (`rotateY`, `translateZ`, `scale`) to avoid third-party libraries.
*   Supports chevron navigation, bullet controls, direct card selection, and desktop/mobile touch-drag/swipe gestures.
*   Features inline high-contrast SVG brand logos (BookMyShow, Apple, Ixigo, Reliance Digital).

### 2. Video Chapters Carousel & AI Generator (Task 2)
*   A video tab switcher embedded with the official YouTube Iframe Player API.
*   Features a custom chapters list that highlights the active playing section in real-time using a sub-second playback sync timer.
*   Includes an **Automated Chapter Generator Widget** mimicking an AI parser. Inputting any YouTube link runs a procedural semantic logs analysis and exports clean, copyable HTML structure and JS integration codes.

### 3. Lead Capture Overlay Trigger (Task 3)
*   An engagement-driven lead capture lock. When a user plays the embedded video, the system monitors playback.
*   At exactly 6 seconds of playtime, the video automatically pauses and displays a glassmorphic modal overlay trapping focus and keyboard actions.
*   Validates input values (Name, Email, and 10-digit Phone) inline before permitting submission.
*   On verification success, counts down 3 seconds, closes, and automatically resumes playback.
*   Includes a control settings panel on the side to customize the trigger limit and monitor playhead states.

---

## File Structure

```
Subham/
├── index.html       # Structural markup and inline SVGs
├── style.css        # Responsive styling and 3D transforms
├── app.js           # Interactions and API state control
└── README.md        # Documentation and running guide
```

---

## How to Run the Project

Since the project uses the official YouTube Iframe Player API, browser security policies may block iframe features when run directly via the file protocol (`file://`). Running a local HTTP server is highly recommended:

### Method 1: Python HTTP Server (Built-in)
Run the following in your terminal inside this directory:
```bash
python -m http.server 8000
```
Open **`http://localhost:8000`** in your browser.

### Method 2: Node.js http-server
Run the following in your terminal:
```bash
npx http-server -p 8080
```
Open **`http://localhost:8080`** in your browser.
