# Mr. Roofer Atlanta - Website

A premium, production-grade website for a roofing company serving Metro Atlanta with lead capture and Slack notification integration.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Slack Webhook:**
   - Go to https://api.slack.com/messaging/webhooks
   - Create a new Slack app or use an existing one
   - Add an Incoming Webhook to your workspace
   - Copy the webhook URL
   - Set as environment variable:
     ```bash
     export SLACK_WEBHOOK_URL="https://hooks.slack.com/services/YOUR/WEBHOOK/URL"
     ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open in browser:**
   Navigate to `http://localhost:3000`

## Features

- **Lead Capture Form** - Collects customer information
- **Slack Notifications** - Instant alerts when new leads come in
- **Responsive Design** - Works on all devices
- **Modern UI** - Premium aesthetic with copper/slate color scheme
- **24/7 Emergency Badge** - Highlights availability
- **Service Showcase** - All roofing services displayed

## Pages to Create

### Home Page (Complete)
- `index.html` - Main landing page with lead form

### City/Location Pages (To Be Created)
1. `atlanta.html` - Atlanta main location
2. `marietta.html` - Marietta
3. `alpharetta.html` - Alpharetta
4. `sandy-springs.html` - Sandy Springs
5. `smyrna.html` - Smyrna
6. `woodstock.html` - Woodstock
7. `cartersville.html` - Cartersville
8. `cumming.html` - Cumming
9. `milton.html` - Milton
10. `roswell.html` - Roswell
11. `kennesaw.html` - Kennesaw
12. `johns-creek.html` - Johns Creek

### Service Pages (To Be Created)
1. `residential-roofing.html` - Residential services
2. `commercial-roofing.html` - Commercial services
3. `roof-repair.html` - Repair services
4. `roof-replacement.html` - Replacement services
5. `emergency-services.html` - 24/7 emergency

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/leads` | POST | Submit new lead |
| `/api/leads` | GET | Get all leads |
| `/api/leads/:id` | GET | Get specific lead |
| `/api/health` | GET | Health check |

## Lead Data Structure

```json
{
  "firstName": "John",
  "lastName": "Smith",
  "email": "john@example.com",
  "phone": "(770) 555-1234",
  "service": "roof-repair",
  "address": "123 Main St, Atlanta, GA",
  "message": "Need roof inspection",
  "timestamp": "2024-01-28T12:00:00.000Z",
  "source": "https://mrrooferatlanta.com"
}
```

## Slack Message Format

When a lead is submitted, Slack receives a rich message with:
- Lead name, phone, email
- Service type requested
- Property address
- Custom message
- Call/Email action buttons
- Timestamp

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `SLACK_WEBHOOK_URL` | Slack Incoming Webhook URL | Yes |
| `PORT` | Server port (default: 3000) | No |

## Design System

### Colors
- **Slate Dark:** #1a1d23
- **Copper Accent:** #c17f59
- **Cream:** #f5f2ed

### Fonts
- **Display:** Bebas Neue
- **Body:** DM Sans

## License

MIT
