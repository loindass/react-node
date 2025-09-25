# DABA Converter API Documentation

## Base URL
`http://localhost:5000/api`

## Endpoints

### POST /pdf/to-text
Extract text content from PDF file.

**Request:**
- Form-data with PDF file

**Response:**
```json
{
  "success": true,
  "text": "extracted text content",
  "pages": 5,
  "metadata": { ... }
}