# 👻 Ghost Job Detector

## 🎯 Stop Wasting Time on Fake Job Postings

Ghost Job Detector is a powerful browser extension that helps job seekers identify suspicious job postings before wasting time on applications that lead nowhere. Using advanced heuristics and real-time analysis, it flags potential ghost jobs with specific reasons why they're suspicious.

## 🚀 Features

### 🔍 **13 Advanced Detection Algorithms**
- 🗓️ **Old Postings** - Jobs over 30 days old
- 🎭 **Vague Titles** - "Ninja", "Guru", "Rockstar" positions
- 👤 **Missing Recruiters** - No clear hiring contact
- 🎯 **Senior Roles Without Recruiters** - Major red flag for architect/senior positions
- 🚫 **Off-LinkedIn Responses** - "Responses managed off LinkedIn"
- 🏢 **Unverified Companies** - No company profile links
- 📝 **Generic Descriptions** - Copy-paste job descriptions
- 💰 **No Salary Information** - Missing compensation details
- 💲 **No Salary Ranges** - Vague about actual numbers
- 📊 **High Application Counts** - Suspiciously popular postings (>100 applicants)
- 💸 **Unrealistic Salary Ranges** - $75k+ spreads (e.g., $130k-$250k)
- ⏰ **Expired Deadlines** - Application deadlines that have passed
- 🔄 **Reposted Jobs** - Jobs that were reposted (original likely failed)

### 🎨 **User Experience**
- **Manual Scanning** - Click to analyze when ready (no auto-interference)
- **Visual Risk Scoring** - Clear 1-13 risk assessment
- **Detailed Explanations** - Specific reasons for each flag
- **Professional UI** - Clean design that doesn't disrupt LinkedIn
- **Expandable Analysis** - Click badge for full breakdown

## 🔧 Installation

### From Chrome Web Store (Recommended)
1. Visit the [Chrome Web Store](#) 
2. Click "Add to Chrome"
3. Navigate to any LinkedIn job posting
4. Click the "🔍 Scan for Ghost Job" button

### Manual Installation (Developer Mode)
1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension will appear in your toolbar

## 💻 Usage

1. **Visit a job posting** on LinkedIn, Indeed, or Greenhouse
2. **Look for the scan button** in the top-right corner
3. **Click "🔍 Scan for Ghost Job"** to analyze the posting
4. **Review the results**:
   - ✅ **Green**: Looks legitimate
   - ⚠️ **Orange**: Possible ghost job (2+ flags)
   - 🔥 **Red**: High ghost job risk (3+ flags)
5. **Click the badge** to see detailed analysis

## 🌍 Supported Platforms

- ✅ **LinkedIn** - Full support with job-specific selectors
- ✅ **Indeed** - Basic support
- ✅ **Greenhouse** - Basic support
- 🔜 **More platforms** coming soon

## 🛡️ Privacy & Security

- **No data collection** - Analysis happens locally in your browser
- **No personal information** accessed or stored
- **No network requests** - Everything runs client-side
- **Open source** - Full transparency of code and methods

## 🧠 How It Works

The extension uses sophisticated pattern matching and heuristic analysis:

1. **DOM Analysis** - Extracts job content using precise selectors
2. **Pattern Recognition** - Identifies suspicious phrases and structures
3. **Data Validation** - Checks for missing or unrealistic information
4. **Risk Calculation** - Weights different factors for overall score
5. **User Presentation** - Shows results with clear explanations

## 📊 Why Ghost Jobs Exist

Companies post fake jobs for various reasons:
- **Talent pipeline building** - Collecting resumes for future use
- **Market research** - Gauging available talent
- **Compliance requirements** - Meeting posting quotas
- **Impression management** - Appearing to be growing
- **Internal candidate justification** - Legal requirements for hiring

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Report Issues** - Found a false positive/negative? Let us know!
2. **Suggest Features** - Ideas for new detection methods
3. **Code Contributions** - Submit pull requests
4. **Testing** - Try it on different job sites and report results

### Development Setup

```bash
git clone https://github.com/yourusername/ghostJobDetector.git
cd ghostJobDetector
# Load unpacked extension in Chrome developer mode
```

## 📝 Changelog

### v1.0.0 (Initial Release)
- 13 comprehensive detection algorithms
- LinkedIn integration with XPath selectors
- Manual scanning system
- Detailed risk analysis UI
- Support for Indeed and Greenhouse

## 🆘 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/ghostJobDetector/issues)
- **Email**: support@ghostjobdetector.com
- **Twitter**: [@GhostJobDetector](https://twitter.com/ghostjobdetector)

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## ⭐ Star This Project

If Ghost Job Detector has saved you time and frustration, please consider starring this repository to help others discover it!

---

**Disclaimer**: This tool provides analysis to help identify potentially suspicious job postings. Users should apply their own judgment when making career decisions. Not all flagged jobs are necessarily fake, and some legitimate jobs may be flagged due to poor posting practices.
