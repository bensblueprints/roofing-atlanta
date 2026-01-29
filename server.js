const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// In-memory storage for leads (in production, use a database)
const leads = [];

// Slack webhook configuration
// Replace with your actual Slack webhook URL
const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL || 'YOUR_SLACK_WEBHOOK_URL_HERE';

// Function to send Slack notification
async function sendSlackNotification(lead) {
    const slackMessage = {
        blocks: [
            {
                type: "header",
                text: {
                    type: "plain_text",
                    text: "🏠 New Lead from Mr. Roofer Atlanta!",
                    emoji: true
                }
            },
            {
                type: "section",
                fields: [
                    {
                        type: "mrkdwn",
                        text: `*Name:*\n${lead.firstName} ${lead.lastName}`
                    },
                    {
                        type: "mrkdwn",
                        text: `*Phone:*\n${lead.phone}`
                    },
                    {
                        type: "mrkdwn",
                        text: `*Email:*\n${lead.email}`
                    },
                    {
                        type: "mrkdwn",
                        text: `*Service:*\n${formatServiceType(lead.service)}`
                    }
                ]
            },
            {
                type: "section",
                fields: [
                    {
                        type: "mrkdwn",
                        text: `*Address:*\n${lead.address || 'Not provided'}`
                    },
                    {
                        type: "mrkdwn",
                        text: `*Source:*\n${lead.source || 'Website'}`
                    }
                ]
            },
            {
                type: "section",
                text: {
                    type: "mrkdwn",
                    text: `*Message:*\n${lead.message || 'No message provided'}`
                }
            },
            {
                type: "context",
                elements: [
                    {
                        type: "mrkdwn",
                        text: `📅 Submitted: ${new Date(lead.timestamp).toLocaleString('en-US', {
                            timeZone: 'America/New_York',
                            dateStyle: 'full',
                            timeStyle: 'short'
                        })} EST`
                    }
                ]
            },
            {
                type: "divider"
            },
            {
                type: "actions",
                elements: [
                    {
                        type: "button",
                        text: {
                            type: "plain_text",
                            text: "📞 Call Now",
                            emoji: true
                        },
                        url: `tel:${lead.phone.replace(/\D/g, '')}`,
                        style: "primary"
                    },
                    {
                        type: "button",
                        text: {
                            type: "plain_text",
                            text: "✉️ Send Email",
                            emoji: true
                        },
                        url: `mailto:${lead.email}`
                    }
                ]
            }
        ]
    };

    try {
        if (SLACK_WEBHOOK_URL && SLACK_WEBHOOK_URL !== 'YOUR_SLACK_WEBHOOK_URL_HERE') {
            const response = await fetch(SLACK_WEBHOOK_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(slackMessage)
            });

            if (!response.ok) {
                console.error('Slack notification failed:', response.statusText);
                return false;
            }
            console.log('Slack notification sent successfully');
            return true;
        } else {
            console.log('Slack webhook URL not configured. Lead data:');
            console.log(JSON.stringify(lead, null, 2));
            return true; // Return true so the lead is still saved
        }
    } catch (error) {
        console.error('Error sending Slack notification:', error);
        return false;
    }
}

// Helper function to format service type for display
function formatServiceType(service) {
    const serviceMap = {
        'roof-repair': 'Roof Repair',
        'roof-replacement': 'Roof Replacement',
        'new-construction': 'New Construction',
        'commercial-roofing': 'Commercial Roofing',
        'emergency-repair': '🚨 Emergency Repair',
        'inspection': 'Free Inspection',
        'other': 'Other'
    };
    return serviceMap[service] || service;
}

// API endpoint to handle lead form submissions
app.post('/api/leads', async (req, res) => {
    try {
        const lead = {
            id: Date.now().toString(),
            ...req.body,
            createdAt: new Date().toISOString()
        };

        // Validate required fields
        const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'service'];
        const missingFields = requiredFields.filter(field => !lead[field]);

        if (missingFields.length > 0) {
            return res.status(400).json({
                success: false,
                error: `Missing required fields: ${missingFields.join(', ')}`
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(lead.email)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid email format'
            });
        }

        // Store the lead
        leads.push(lead);
        console.log(`New lead received: ${lead.firstName} ${lead.lastName} - ${lead.email}`);

        // Send Slack notification
        const slackSent = await sendSlackNotification(lead);

        res.status(201).json({
            success: true,
            message: 'Lead submitted successfully',
            leadId: lead.id,
            slackNotified: slackSent
        });

    } catch (error) {
        console.error('Error processing lead:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

// API endpoint to get all leads (protected - add authentication in production)
app.get('/api/leads', (req, res) => {
    res.json({
        success: true,
        count: leads.length,
        leads: leads
    });
});

// API endpoint to get a single lead
app.get('/api/leads/:id', (req, res) => {
    const lead = leads.find(l => l.id === req.params.id);
    if (!lead) {
        return res.status(404).json({
            success: false,
            error: 'Lead not found'
        });
    }
    res.json({
        success: true,
        lead: lead
    });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        leadsCount: leads.length
    });
});

// Serve static files for any route (SPA support)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🏠 Mr. Roofer Atlanta - Lead Management Server              ║
║                                                               ║
║   Server running on: http://localhost:${PORT}                    ║
║                                                               ║
║   Endpoints:                                                  ║
║   • POST /api/leads    - Submit new lead                      ║
║   • GET  /api/leads    - Get all leads                        ║
║   • GET  /api/leads/:id - Get specific lead                   ║
║   • GET  /api/health   - Health check                         ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
    `);

    if (!SLACK_WEBHOOK_URL || SLACK_WEBHOOK_URL === 'YOUR_SLACK_WEBHOOK_URL_HERE') {
        console.log('\n⚠️  Warning: Slack webhook URL not configured.');
        console.log('   Set SLACK_WEBHOOK_URL environment variable to enable Slack notifications.');
        console.log('   Get your webhook URL from: https://api.slack.com/messaging/webhooks\n');
    }
});

module.exports = app;
