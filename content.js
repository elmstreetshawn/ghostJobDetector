
(function () {
  let isScanned = false;

  // Debug: Log that the script is loading
  console.log("Ghost Job Detector: Content script loaded on", window.location.href);

  function createScanButton() {
    // Debug: Log button creation attempt
    console.log("Ghost Job Detector: Attempting to create scan button");
    
    // Remove existing button if present
    const existingScanButton = document.querySelector('[data-ghost-job-scan-button]');
    if (existingScanButton) {
      existingScanButton.remove();
      console.log("Ghost Job Detector: Removed existing button");
    }

    // Check if we're on a job page by looking for job-related content
    const isJobPage = document.querySelector('h1') && 
                      (window.location.href.includes('/jobs/') || 
                       document.body.innerText.toLowerCase().includes('apply') ||
                       document.querySelector('[data-job-id]') ||
                       document.querySelector('.job-details') ||
                       document.querySelector('.jobs-search'));

    if (!isJobPage) {
      console.log("Ghost Job Detector: Not a job page, skipping button creation");
      return;
    }

    console.log("Ghost Job Detector: Creating scan button on job page");

    const buttonHost = document.createElement("div");
    buttonHost.setAttribute('data-ghost-job-scan-button', 'true');
    const shadow = buttonHost.attachShadow({ mode: "open" });

    shadow.innerHTML = `
      <style>
        .scan-button {
          position: fixed;
          top: 10px;
          right: 10px;
          background: #0073b1;
          color: white;
          border: none;
          padding: 12px 20px;
          border-radius: 8px;
          font-weight: bold;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          cursor: pointer;
          z-index: 9999;
          box-shadow: 0 2px 10px rgba(0,0,0,0.2);
          transition: all 0.3s ease;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .scan-button:hover {
          background: #005a8b;
          transform: translateY(-1px);
          box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        }
        
        .scan-button:active {
          transform: translateY(0);
        }
        
        .scan-button.scanning {
          background: #666;
          cursor: not-allowed;
        }
        
        .spinner {
          width: 14px;
          height: 14px;
          border: 2px solid #ffffff40;
          border-top: 2px solid #ffffff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      </style>
      
      <button class="scan-button" id="scanButton">
        <span id="buttonText">🔍 Scan for Ghost Job</span>
      </button>
    `;

    const button = shadow.getElementById('scanButton');
    const buttonText = shadow.getElementById('buttonText');

    button.addEventListener('click', () => {
      if (button.classList.contains('scanning')) return;
      
      button.classList.add('scanning');
      buttonText.innerHTML = '<div class="spinner"></div> Scanning...';
      
      // Small delay to show the scanning state
      setTimeout(() => {
        const result = runHeuristics();
        if (result) {
          injectBadge(result.score, result.heuristics);
          isScanned = true;
          // Hide scan button after successful scan
          buttonHost.style.display = 'none';
        } else {
          button.classList.remove('scanning');
          buttonText.textContent = '❌ Could not analyze this page';
          setTimeout(() => {
            buttonText.textContent = '🔍 Scan for Ghost Job';
          }, 3000);
        }
      }, 1000);
    });

    document.body.appendChild(buttonHost);
    console.log("Ghost Job Detector: Scan button added to page");
  }
  function injectBadge(score, heuristics) {
    // Remove existing badge if present
    const existingBadge = document.querySelector('[data-ghost-job-detector]');
    if (existingBadge) {
      existingBadge.remove();
    }

    const badgeHost = document.createElement("div");
    badgeHost.setAttribute('data-ghost-job-detector', 'true');
    const shadow = badgeHost.attachShadow({ mode: "open" });

    let badgeColor = "green";
    let badgeText = "✅ Looks Legit";

    if (score >= 2) {
      badgeColor = "orange";
      badgeText = "⚠️ Possible Ghost Job";
    }
    if (score >= 3) {
      badgeColor = "red";
      badgeText = "🔥 GHOST JOB RISK";
    }

    // Generate detailed reasons
    const reasons = [];
    if (heuristics.oldPost) reasons.push("🗓️ Job posting is over 30 days old");
    if (heuristics.vagueTitle) reasons.push("🎭 Job title contains vague/trendy terms");
    if (heuristics.missingRecruiter) reasons.push("👤 No clear recruiter information");
    if (heuristics.seniorRoleNoRecruiter) reasons.push("🎯 Senior/Architect role with no named recruiter (major red flag)");
    if (heuristics.responsesOffLinkedIn) reasons.push("🚫 Responses managed off LinkedIn (huge red flag)");
    if (heuristics.noCompanyLink) reasons.push("🏢 Company profile not linked/verified");
    if (heuristics.genericDescription) reasons.push("📝 Job description is too short or generic");
    if (heuristics.noSalaryInfo) reasons.push("💰 No salary or compensation information provided");
    if (heuristics.noSalaryRange) reasons.push("💲 No specific salary range provided (mentions compensation but no numbers)");
    if (heuristics.highApplications) reasons.push("📊 Unusually high number of applicants (>200)");
    if (heuristics.wideSalaryRange) reasons.push("💸 Unrealistically wide salary range (>$75k spread)");
    if (heuristics.expiredDeadline) reasons.push("⏰ Application deadline has already passed");
    if (heuristics.isReposted) reasons.push("🔄 Job was reposted (original posting likely failed)");

    const reasonsHtml = reasons.length > 0 
      ? `<div class="reasons">
           <h4>🚩 Red Flags Detected:</h4>
           <ul>${reasons.map(reason => `<li>${reason}</li>`).join('')}</ul>
         </div>`
      : `<div class="reasons">
           <h4>✅ No Major Red Flags</h4>
           <p>This job posting appears legitimate based on our analysis.</p>
         </div>`;

    shadow.innerHTML = `
      <style>
        .badge-container {
          position: fixed;
          top: 10px;
          right: 10px;
          z-index: 9999;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        
        .badge {
          background: ${badgeColor};
          color: white;
          padding: 8px 12px;
          border-radius: 6px;
          font-weight: bold;
          cursor: pointer;
          box-shadow: 0 2px 10px rgba(0,0,0,0.2);
          transition: all 0.3s ease;
          user-select: none;
        }
        
        .badge:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 15px rgba(0,0,0,0.3);
        }
        
        .details {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 8px;
          background: white;
          border: 1px solid #ddd;
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          width: 320px;
          display: none;
          animation: slideDown 0.3s ease;
        }
        
        .details.show {
          display: block;
        }
        
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .details-header {
          background: ${badgeColor};
          color: white;
          padding: 12px 16px;
          border-radius: 8px 8px 0 0;
          font-weight: bold;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .close-btn {
          background: none;
          border: none;
          color: white;
          font-size: 18px;
          cursor: pointer;
          padding: 0;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .details-content {
          padding: 16px;
          color: #333;
        }
        
        .reasons h4 {
          margin: 0 0 12px 0;
          font-size: 14px;
          color: #333;
        }
        
        .reasons ul {
          margin: 0;
          padding-left: 20px;
          list-style: none;
        }
        
        .reasons li {
          margin: 8px 0;
          font-size: 13px;
          line-height: 1.4;
          position: relative;
        }
        
        .reasons p {
          margin: 0;
          font-size: 13px;
          line-height: 1.4;
          color: #666;
        }
        
        .score-info {
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #eee;
          font-size: 12px;
          color: #666;
        }
      </style>
      
      <div class="badge-container">
        <div class="badge" id="ghostJobBadge">${badgeText}</div>
        <div class="details" id="detailsPanel">
          <div class="details-header">
            <span>Ghost Job Analysis</span>
            <button class="close-btn" id="closeBtn">×</button>
          </div>
          <div class="details-content">
            ${reasonsHtml}
            <div class="score-info">
              Risk Score: ${score}/13 | Click badge to toggle details
            </div>
          </div>
        </div>
      </div>
    `;

    // Add click handlers
    const badge = shadow.getElementById('ghostJobBadge');
    const details = shadow.getElementById('detailsPanel');
    const closeBtn = shadow.getElementById('closeBtn');

    badge.addEventListener('click', () => {
      details.classList.toggle('show');
    });

    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      details.classList.remove('show');
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!badgeHost.contains(e.target)) {
        details.classList.remove('show');
      }
    });

    document.body.appendChild(badgeHost);
  }

  function runHeuristics() {
    try {
      // Helper function to find elements by XPath
      function getElementByXPath(xpath) {
        return document.evaluate(xpath, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
      }

      function getElementsByXPath(xpath) {
        const result = document.evaluate(xpath, document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
        const elements = [];
        for (let i = 0; i < result.snapshotLength; i++) {
          elements.push(result.snapshotItem(i));
        }
        return elements;
      }

      // LinkedIn job details container XPath (simplified for flexibility)
      const jobDetailsContainer = getElementByXPath("//div[@class='jobs-search__job-details--wrapper']");

      if (!jobDetailsContainer) {
        console.log("LinkedIn job details container not found, trying fallback selectors");
        // Fallback to CSS selectors if XPath fails
      }

      // Get the main content div that contains all job details - MOVED HERE
      const mainContentDiv = document.querySelector(".jobs-details__main-content") || 
                            getElementByXPath("//div[contains(@class,'jobs-details__main-content')]") ||
                            jobDetailsContainer;
      
      const mainContentText = mainContentDiv?.innerText || "";
      console.log("Main content found:", {
        element: !!mainContentDiv,
        textLength: mainContentText.length,
        preview: mainContentText.substring(0, 200) + "..."
      });

      // More specific XPath selectors for job description content
      const jobDescriptionElement = getElementByXPath("//div[@id='job-details']") || 
                                   getElementByXPath("//div[contains(@class,'jobs-description__content')]") ||
                                   getElementByXPath("//article[contains(@class,'jobs-description__container')]") ||
                                   getElementByXPath("//div[contains(@class,'job-details-module')]") ||
                                   document.querySelector(".jobs-description__content, .job-details-jobs-unified-top-card__job-description, .jobs-description, .job-details-module");

      // Get job description text with better extraction - try multiple approaches
      let jobDescription = "";
      if (jobDescriptionElement) {
        jobDescription = jobDescriptionElement.innerText || "";
      }
      
      // Fallback: if job description is still short, try to extract from main content
      if (jobDescription.length < 200) {
        // Look for "About the job" or "Job Description" sections in main content
        const aboutJobMatch = mainContentText.match(/(?:about the job|job description|role description|what you'll do)(.*?)(?:what you'll bring|requirements|qualifications|benefits|compensation|about us|$)/is);
        if (aboutJobMatch && aboutJobMatch[1]) {
          jobDescription = aboutJobMatch[1].trim();
        }
      }
      console.log("Job description found:", {
        element: !!jobDescriptionElement,
        length: jobDescription.length,
        preview: jobDescription.substring(0, 100) + "..."
      });

      // Job title with more specific selectors
      const jobTitleElement = getElementByXPath("//h1[contains(@class, 'job-title')] | //h1") || 
                             document.querySelector("h1, .job-details-jobs-unified-top-card__job-title, .jobs-unified-top-card__job-title");
      const jobTitle = jobTitleElement?.innerText.toLowerCase() || "";
      
      const bodyText = document.body.innerText.toLowerCase();
      
      // Look for posting date within job details
      const postAgeMatch = bodyText.match(/posted\s+(\d+)\s+(day|week|month)s?\s+ago/i) || 
                           bodyText.match(/(\d+)\s+(day|week|month)s?\s+ago/i);
      
      // Look for recruiter/hiring manager info
      const recruiterSection = getElementByXPath("//div[contains(@class, 'hirer-card')] | //div[contains(@class, 'recruiter')] | //div[contains(@class, 'hiring-team')]") ||
                               document.querySelector("[data-recruiter-info], .recruiter-info, .job-details-jobs-unified-top-card__primary-description-container, .jobs-unified-top-card__primary-description");
      
      // Enhanced recruiter detection - look for actual names/contacts in the content
      const hasNamedRecruiter = /contact\s+\w+\s+\w+|recruiter:?\s+\w+\s+\w+|hiring\s+manager:?\s+\w+\s+\w+|reach\s+out\s+to\s+\w+\s+\w+/i.test(mainContentText);
      
      // Check if this is a senior/architect role that should definitely have a recruiter
      const isSeniorRole = /(architect|senior|principal|lead|director|manager|vp|chief)/i.test(jobTitle);
      
      // Missing recruiter is more suspicious for senior roles
      const missingRecruiter = !recruiterSection && !hasNamedRecruiter;
      const seniorRoleNoRecruiter = isSeniorRole && missingRecruiter;
      
      // Check for "Responses managed off LinkedIn" - major red flag
      // Look for exact phrases that indicate responses are handled outside LinkedIn
      const responsesOffLinkedIn = /responses?\s+managed\s+off\s+linkedin/i.test(mainContentText) ||
                                  /responses?\s+handled\s+off\s+linkedin/i.test(mainContentText) ||
                                  /applications?\s+managed\s+off\s+linkedin/i.test(mainContentText) ||
                                  /managed\s+off\s+linkedin/i.test(mainContentText);
      
      console.log("Off-LinkedIn response detection:", {
        found: responsesOffLinkedIn,
        managedOffLinkedIn: /managed\s+off\s+linkedin/i.test(mainContentText),
        responsesManaged: /responses?\s+managed\s+off\s+linkedin/i.test(mainContentText),
        applicationsManaged: /applications?\s+managed\s+off\s+linkedin/i.test(mainContentText),
        searchPreview: mainContentText.substring(0, 500)
      });
      
      // Check for company verification link
      const isVerifiedCompany = getElementByXPath("//a[contains(@class, 'company-name')] | //a[contains(@href, '/company/')]") ||
                               document.querySelector(".jobs-unified-top-card__company-name a, .job-details-jobs-unified-top-card__company-name a");
      
      // Improved description analysis
      console.log("Description analysis debug:", {
        descriptionElement: !!jobDescriptionElement,
        descriptionLength: jobDescription.length,
        descriptionPreview: jobDescription.substring(0, 300) + "...",
        mainContentLength: mainContentText.length,
        bodyTextLength: bodyText.length
      });
      
      // More realistic thresholds - a real job description should be substantial
      const tooShort = jobDescription.length < 500;
      
      // For longer descriptions, require multiple generic phrases to flag as generic
      const genericPhrasesMatches = jobDescription.toLowerCase().match(/(we are looking for|seeking|candidate will|ideal candidate|fast-paced environment|competitive salary|great benefits|join our team|exciting opportunity|dynamic team|work with us|great company|amazing opportunity)/g) || [];
      
      let genericPhrases = false;
      if (jobDescription.length < 1000) {
        // Short descriptions: flag if ANY generic phrase found
        genericPhrases = genericPhrasesMatches.length > 0;
      } else {
        // Long descriptions: flag only if 3+ generic phrases found (indicates lazy copy-paste)
        genericPhrases = genericPhrasesMatches.length >= 3;
      }
      
      const hasGenericDescription = tooShort || genericPhrases;
      
      console.log("Generic description check:", {
        tooShort: tooShort,
        genericPhrasesCount: genericPhrasesMatches.length,
        genericPhrasesFound: genericPhrasesMatches,
        threshold: jobDescription.length < 1000 ? "1+ phrases" : "3+ phrases", 
        hasGenericPhrases: genericPhrases,
        flagged: hasGenericDescription
      });
      
      // Check for salary/compensation info and analyze ranges
      const salaryInfo = mainContentText.toLowerCase().includes("salary") || 
                        mainContentText.toLowerCase().includes("compensation") || 
                        mainContentText.includes("$") || 
                        mainContentText.includes("€") || 
                        mainContentText.includes("£");
      
      // Extract salary ranges from the main content text
      const salaryText = mainContentText;
      
      // Multiple regex patterns to catch different salary formats
      const salaryPatterns = [
        // Standard patterns: $130k - $250k, $130K - $250K
        /\$(\d{1,3}(?:,?\d{3})*(?:k|K)?)\s*[-–—]\s*\$?(\d{1,3}(?:,?\d{3})*(?:k|K)?)/g,
        // With /yr suffix: $130K/yr - $250K/yr
        /\$(\d{1,3}(?:,?\d{3})*(?:k|K)?)\/yr\s*[-–—]\s*\$?(\d{1,3}(?:,?\d{3})*(?:k|K)?)\/yr/g,
        // With spaces: $ 130k - $ 250k
        /\$\s*(\d{1,3}(?:,?\d{3})*(?:k|K)?)\s*[-–—]\s*\$?\s*(\d{1,3}(?:,?\d{3})*(?:k|K)?)/g,
        // Explicit format: $130,000 - $250,000 per year
        /\$(\d{1,3}(?:,\d{3})*)\s*[-–—]\s*\$?(\d{1,3}(?:,\d{3})*)\s*(?:per\s+year|annually)?/g,
        // Range with "to": $130k to $250k
        /\$(\d{1,3}(?:,?\d{3})*(?:k|K)?)\s+to\s+\$?(\d{1,3}(?:,?\d{3})*(?:k|K)?)/g,
        // Range with /yr and "to": $130K/yr to $250K/yr
        /\$(\d{1,3}(?:,?\d{3})*(?:k|K)?)\/yr\s+to\s+\$?(\d{1,3}(?:,?\d{3})*(?:k|K)?)\/yr/g
      ];
      
      let wideSalaryRange = false;
      let salaryRangeMatch = null;
      
      // Try each pattern
      for (let i = 0; i < salaryPatterns.length; i++) {
        const pattern = salaryPatterns[i];
        pattern.lastIndex = 0; // Reset regex state
        
        const matches = pattern.exec(salaryText);
        console.log(`Pattern ${i + 1} test:`, {
          pattern: pattern.source,
          matches: matches,
          testString: salaryText.substring(180, 220) // Show area around salary
        });
        
        if (matches && matches.length >= 3) {
          salaryRangeMatch = matches;
          console.log(`Pattern ${i + 1} matched!`, matches);
          break;
        }
      }
      
      console.log("Salary search debug:", {
        mainContentLength: mainContentText.length,
        containsDollar: salaryText.includes('$'),
        containsK: salaryText.toLowerCase().includes('k'),
        salaryKeywords: {
          salary: salaryText.toLowerCase().includes('salary'),
          compensation: salaryText.toLowerCase().includes('compensation'),
          year: salaryText.toLowerCase().includes('year')
        },
        firstDollarIndex: salaryText.indexOf('$'),
        salaryPreview: salaryText.substring(
          Math.max(0, salaryText.indexOf('$') - 50), 
          salaryText.indexOf('$') + 100
        )
      });
      
      if (salaryRangeMatch) {
        const [, lowStr, highStr] = salaryRangeMatch;
        
        // Convert to numbers (handle 'k' suffix)
        const lowSalary = parseFloat(lowStr.replace(/,/g, '')) * (lowStr.toLowerCase().includes('k') ? 1000 : 1);
        const highSalary = parseFloat(highStr.replace(/,/g, '')) * (highStr.toLowerCase().includes('k') ? 1000 : 1);
        
        const salarySpread = highSalary - lowSalary;
        const spreadPercentage = (salarySpread / lowSalary) * 100;
        
        // Flag if spread is >$75k or >60% of the low end
        wideSalaryRange = salarySpread > 75000 || spreadPercentage > 60;
        
        console.log("Salary analysis:", {
          found: salaryRangeMatch[0],
          lowStr,
          highStr,
          lowSalary,
          highSalary,
          spread: salarySpread,
          spreadPercentage: Math.round(spreadPercentage),
          flagged: wideSalaryRange
        });
      } else {
        console.log("No salary range pattern matched in main content");
      }
      
      // Separate flag for jobs that mention salary/compensation but don't provide specific ranges
      const hasSalaryMention = salaryInfo;
      const noSalaryRange = hasSalaryMention && !salaryRangeMatch; // Has salary keywords but no actual range
      const noSalaryAtAll = !salaryInfo; // No salary mention whatsoever
      
      console.log("Salary flags:", {
        hasSalaryMention,
        hasSalaryRange: !!salaryRangeMatch,
        noSalaryRange,
        noSalaryAtAll
      });
      
      // Check for application count (high numbers can indicate ghost jobs)
      // Look in the specific LinkedIn class for application info
      const applicationElement = document.querySelector(".job-details-jobs-unified-top-card__tertiary-description-container") ||
                                 getElementByXPath("//div[contains(@class,'job-details-jobs-unified-top-card__tertiary-description-container')]");
      
      let applicationCount = null;
      let applicationCountNumber = 0;
      
      if (applicationElement) {
        const applicationText = applicationElement.innerText;
        const applicationMatch = applicationText.match(/(\d+)\s+people\s+clicked\s+apply/i) ||
                                applicationText.match(/over\s+(\d+)\s+people\s+clicked\s+apply/i);
        if (applicationMatch) {
          applicationCount = applicationMatch[1];
          applicationCountNumber = parseInt(applicationMatch[1]);
        }
        console.log("Application element found:", {
          text: applicationText,
          match: applicationMatch,
          count: applicationCount
        });
      } else {
        // Fallback to body text search
        const bodyApplicationMatch = bodyText.match(/(\d+)\s+(?:people\s+clicked\s+apply|applicants?)/i) ||
                                    bodyText.match(/over\s+(\d+)\s+(?:people\s+clicked\s+apply|applicants?)/i);
        if (bodyApplicationMatch) {
          applicationCount = bodyApplicationMatch[1];
          applicationCountNumber = parseInt(bodyApplicationMatch[1]);
        }
      }
      
      const highApplicationCount = applicationCountNumber > 200;

      // Check for "reposted" - major red flag indicating the original post failed
      const repostedMatch = bodyText.match(/reposted\s+(\d+)\s+(day|week|month)s?\s+ago/i) ||
                           mainContentText.match(/reposted\s+(\d+)\s+(day|week|month)s?\s+ago/i);
      
      const isReposted = !!repostedMatch;
      
      console.log("Repost detection:", {
        found: isReposted,
        match: repostedMatch ? repostedMatch[0] : null,
        searchArea: mainContentText.substring(0, 300)
      });

      // Check for expired application deadlines
      const currentDate = new Date();
      const currentMonth = currentDate.getMonth() + 1; // JavaScript months are 0-indexed
      const currentDay = currentDate.getDate();
      const currentYear = currentDate.getFullYear();
      
      // Look for application deadline patterns
      const deadlinePatterns = [
        /accept(?:ing)?\s+applications?\s+until\s+(\w+)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/i,
        /deadline\s+(?:is\s+)?(\w+)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/i,
        /applications?\s+(?:due|close)\s+(?:on\s+)?(\w+)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/i
      ];
      
      let expiredDeadline = false;
      for (const pattern of deadlinePatterns) {
        const match = mainContentText.match(pattern);
        if (match) {
          const [, monthName, day, year] = match;
          const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 
                             'july', 'august', 'september', 'october', 'november', 'december'];
          const deadlineMonth = monthNames.findIndex(m => m.startsWith(monthName.toLowerCase())) + 1;
          const deadlineDay = parseInt(day);
          const deadlineYear = parseInt(year);
          
          if (deadlineMonth > 0) {
            const deadlineDate = new Date(deadlineYear, deadlineMonth - 1, deadlineDay);
            expiredDeadline = currentDate > deadlineDate;
            
            console.log("Deadline analysis:", {
              found: match[0],
              deadlineDate: deadlineDate.toDateString(),
              currentDate: currentDate.toDateString(),
              expired: expiredDeadline
            });
            break;
          }
        }
      }

      const heuristics = {
        oldPost: postAgeMatch && (parseInt(postAgeMatch[1]) >= 30 || postAgeMatch[2].includes("month")),
        vagueTitle: /(ninja|guru|rockstar|wizard|generalist|unicorn|superstar|expert|specialist)/.test(jobTitle),
        missingRecruiter: missingRecruiter,
        seniorRoleNoRecruiter: seniorRoleNoRecruiter,
        responsesOffLinkedIn: responsesOffLinkedIn,
        noCompanyLink: !isVerifiedCompany,
        genericDescription: hasGenericDescription,
        noSalaryInfo: noSalaryAtAll,
        noSalaryRange: noSalaryRange,
        highApplications: highApplicationCount,
        wideSalaryRange: wideSalaryRange,
        expiredDeadline: expiredDeadline,
        isReposted: isReposted,
      };

      const score = Object.values(heuristics).filter(Boolean).length;
      
      // Enhanced debug info
      console.log("Ghost Job Detector:", { 
        heuristics, 
        score, 
        jobTitle, 
        bodyTextLength: bodyText.length,
        descriptionLength: jobDescription.length,
        applicationCount: applicationCount ? applicationCount[1] : 'not found',
        foundContainer: !!jobDetailsContainer
      });
      
      return { score, heuristics };
    } catch (error) {
      console.error("Ghost Job Detector error:", error);
      return null;
    }
  }

  // Initialize scan button when page loads
  console.log("Ghost Job Detector: Initializing...");
  
  function init() {
    console.log("Ghost Job Detector: Init called, readyState:", document.readyState);
    createScanButton();
  }
  
  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init);
    document.addEventListener('DOMContentLoaded', init);
  }
  
  // Also create button after delays to handle dynamic loading
  setTimeout(() => {
    console.log("Ghost Job Detector: 2s timeout init");
    createScanButton();
  }, 2000);
  
  setTimeout(() => {
    console.log("Ghost Job Detector: 5s timeout init");
    createScanButton();
  }, 5000);
  
  // Listen for URL changes (LinkedIn is a SPA)
  let currentUrl = window.location.href;
  const observer = new MutationObserver(() => {
    if (window.location.href !== currentUrl) {
      currentUrl = window.location.href;
      console.log("Ghost Job Detector: URL changed to", currentUrl);
      setTimeout(createScanButton, 1000);
    }
  });
  
  observer.observe(document.body, { childList: true, subtree: true });
})();
