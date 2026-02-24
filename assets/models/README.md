# BMW 3D Models Setup Guide

## Problem

The 3D models were loading from an external CDN which can fail due to:

- CORS (Cross-Origin Resource Sharing) issues
- Network connectivity problems
- CDN availability and rate limiting

## Solution

Store 3D models locally in the `models/` subdirectory.

## How to Fix

### Option 1: Download the BMW M4 Model (Recommended)

```bash
# On Windows, you can use PowerShell to download:
$url = "https://cdn.jsdelivr.net/gh/coopercodes/bmwGLB@main/bmw_m4_competition_m_package.glb"
$outPath = "assets\models\bmw_m4_competition_m_package.glb"
Invoke-WebRequest -Uri $url -OutFile $outPath
```

### Option 2: Manual Download

1. Visit: https://cdn.jsdelivr.net/gh/coopercodes/bmwGLB@main/bmw_m4_competition_m_package.glb
2. Save the file as: `assets/models/bmw_m4_competition_m_package.glb`

### Option 3: Use Your Own GLB File

1. Place your GLB file in the `assets/models/` directory
2. Update `data/models.json` with the correct filename:

```json
"glb_assets": {
  "m4": "assets/models/your_model_name.glb"
}
```

## Run a Local Server

For the 3D viewer to work properly, run a local HTTP server:

```bash
# Using Python 3
python -m http.server 8000

# Or using Node.js
npx serve .

# Or using PHP
php -S localhost:8000
```

Then visit: `http://localhost:8000/3d-showcase.html`

## File Structure

```
assets/
├── images/
└── models/                    ← Place GLB files here
    └── bmw_m4_competition_m_package.glb
```

## Troubleshooting

- Check browser console (F12) for detailed error messages
- Ensure the file path in `data/models.json` matches your actual file
- Use a local server - local file paths have CORS restrictions
- GLB files should be under 50MB for good performance
