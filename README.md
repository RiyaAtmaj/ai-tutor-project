# 🌱  Plant Health Analysis

An intelligent plant health analysis system powered by Groq, with a local sensor-based fallback when the AI provider is unavailable. This application uses plant images and environmental sensor data (soil moisture and temperature) to provide plant health insights, suggested actions, and similar past cases.

## 📁 Project Structure

```
ai-tutor-project/
│
├── server/                  # Backend (Node + Express)
│   ├── routes/
│   │   └── analyze.js       # /analyze route for plant analysis
│   │
│   ├── services/
│   │   └── aiService.js     # AI integration and fallback logic
│   │
│   ├── utils/
│   │   └── fileHelper.js    # Image handling and base64 encoding
│   │
│   ├── uploads/             # Temporary uploaded images storage
│   │
│   └── server.js            # Main Express server file
│
├── client/                  # Frontend (Browser)
│   ├── index.html           # Main HTML page
│   ├── style.css            # Styling
│   └── script.js            # Client-side logic
│
├── .env                     # Environment variables (API keys)
├── .gitignore               # Git ignore file
├── package.json             # Dependencies and scripts
└── README.md                # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm
- Groq API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/RiyaAtmaj/ai-tutor-project.git
   cd ai-tutor-project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Create a `.env` file in the root directory
   - Add your Groq API key:
   ```env
   GROQ_API_KEY=your_api_key_here
   PORT=3000
   ```

4. **Start the server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Open in browser**
   - Navigate to `http://localhost:3000`

## 📝 API Endpoints

### POST `/analyze`
Analyzes plant health from an image and environmental sensor data.

**Request:**
- Form Data:
  - `image` (file): Plant image
  - `moisture` (number): Soil moisture percentage (0-100)
  - `temperature` (number): Temperature in Celsius

**Response:**
```json
{
  "reply": "AI analysis of plant health..."
}
```

**Error Response:**
```json
{
  "error": "Error message"
}
```

## 🏗️ Architecture

### Backend
- **Express.js**: Web framework
- **Multer**: File upload handling
- **Groq SDK**: AI analysis engine
- **CORS**: Cross-origin requests

### Frontend
- **Vanilla JavaScript**: No frameworks, pure DOM manipulation
- **FormData API**: Multipart form uploads
- **CSS3**: Modern styling with gradients and animations

## 🔑 Key Features

- **Image Upload**: Upload plant photos for analysis
- **Sensor Integration**: Input soil moisture and temperature
- **AI Analysis**: Get intelligent plant health insights
- **Modular Architecture**: Clean separation of concerns
- **Error Handling**: Comprehensive error messages
- **File Cleanup**: Automatic cleanup after processing

## 📦 Dependencies

- `express`: Web framework
- `cors`: Enable CORS
- `multer`: Handle file uploads
- `groq-sdk`: Groq API client

## 🔒 Security

- **Never push `.env` to GitHub** - API keys are kept in `.env` and added to `.gitignore`
- **Input validation**: All inputs are validated before processing
- **File cleanup**: Uploaded files are deleted after analysis
- **CORS enabled**: Only trusted origins should be allowed in production

## 🛠️ Development

### Code Organization

1. **aiService.js**: Handles AI interactions and sensor-based fallback responses
2. **fileHelper.js**: Image processing (reading, base64 encoding, deletion)
3. **analyze.js**: Express route handler and middleware setup
4. **server.js**: Main application setup and server initialization

### Adding New Features

1. Create new files in appropriate folders
2. Export functions as ES modules
3. Import in server or routes files
4. Update the relevant route handlers

## 📄 License

ISC

## 👤 Author

RiyaAtmaj

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

---

**Built with Node.js and Groq**
