# CodeAlpha_Calculator

A fully functional, modern calculator web application built with vanilla JavaScript, HTML, and CSS. This project provides a clean and intuitive interface for performing basic arithmetic operations and advanced calculations.

## 📋 Table of Contents

- [Features](#features)
- [Technologies Used](#technologies-used)
- [Installation](#installation)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

- **Basic Arithmetic Operations**: Addition, subtraction, multiplication, and division
- **Advanced Functions**: Square root, percentage calculations, decimal support
- **Clear Display**: Large, easy-to-read number display
- **Error Handling**: Handles division by zero and invalid operations
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **User-Friendly Interface**: Intuitive button layout and keyboard support
- **Real-time Calculation**: Immediate feedback for user inputs
- **History Tracking**: Keep track of your recent calculations

## 🛠️ Technologies Used

- **JavaScript (53.8%)** - Logic and calculator functionality
- **CSS (31.4%)** - Styling and responsive design
- **HTML (14.8%)** - Structure and markup

## 💻 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/adnanrahimtech/CodeAlpha_Calculator.git
   ```

2. **Navigate to the project directory:**
   ```bash
   cd CodeAlpha_Calculator
   ```

3. **Open the application:**
   - Simply open `index.html` in your web browser, or
   - Use a local server (e.g., Python's built-in server):
   ```bash
   python -m http.server 8000
   ```
   - Then visit `http://localhost:8000` in your browser

## 📖 Usage

### Basic Operations
1. Click on numbers to input them
2. Click an operation button (+, -, ×, ÷)
3. Enter the next number
4. Press the equals (=) button to see the result

### Keyboard Support
- **Number Keys**: 0-9 for input
- **Operators**: `+`, `-`, `*`, `/`
- **Enter**: Equals
- **Backspace**: Delete last entry
- **Escape**: Clear all (C button)

### Special Functions
- **C**: Clear all entries and start fresh
- **√**: Calculate square root
- **%**: Convert to percentage
- **.**: Decimal point

## 📁 Project Structure

```
CodeAlpha_Calculator/
├── index.html          # Main HTML structure
├── style.css           # Styling and layout
├── script.js           # Calculator logic
└── README.md           # Documentation
```

## 🧮 How It Works

The calculator operates using the following logic:

1. **Input Capture**: Numbers and operators are captured through button clicks or keyboard input
2. **Display Update**: Each input is immediately displayed to the user
3. **Operation Processing**: When an operator is pressed, the current number is stored
4. **Calculation**: When equals is pressed, the stored operation is performed on the current and previous numbers
5. **Result Display**: The result is shown and ready for the next operation

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a new branch (`git checkout -b feature/improvement`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add some improvement'`)
5. Push to the branch (`git push origin feature/improvement`)
6. Open a Pull Request
