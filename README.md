# Scenario C — Assignment Submission Automation

## Overview

This repository contains a Playwright + TypeScript automation solution for the **Assignment Submission** feature from Scenario A.

The task states that the scripts may be written against a public file upload demo, a local mock, a stand-in UI, or as if the LMS existed. I used a **local mock LMS page** because it better represents the real Assignment Submission workflow than a generic upload website such as file.io.

The mock page is located here:

```text
mocks/assignment-submission-page.html
```

It simulates the key behavior expected from the LMS feature:

- student assignment file upload
- supported file type validation
- file size validation
- assignment resubmission
- teacher notification trigger after successful submission

## Framework

**Playwright + TypeScript**

I chose Playwright because it is a strong fit for testing modern web applications, supports file upload interactions cleanly, and allows tests to be written in a readable way with reliable locators and assertions.

## What Is Covered

The automated tests cover:

1. Successful PDF assignment upload
2. Supported file type validation for PDF, DOCX, JPG, and PNG
3. Validation when the student tries to submit without selecting a file
4. Unsupported file type rejection
5. File size validation for files larger than 10 MB
6. Resubmission replacing the previous submission
7. Teacher notification being triggered after a successful submission

## Project Structure

```text
assignment-submission-automation/
│
├── tests/
│   └── assignment-submission.spec.ts
│
├── fixtures/
│   ├── valid-assignment.pdf
│   ├── valid-assignment.docx
│   ├── valid-image.jpg
│   ├── valid-image.png
│   ├── unsupported-file.txt
│   └── oversized-file.pdf
│
├── mocks/
│   └── assignment-submission-page.html
│
├── SUBMISSION_NOTE.md
├── playwright.config.ts
├── package.json
└── README.md
```

## How to Run

Install dependencies:

```bash
npm install
```

Install Playwright browsers:

```bash
npx playwright install
```

Run tests:

```bash
npm test
```

Run tests in headed mode:

```bash
npm run test:headed
```

Open HTML report:

```bash
npm run show-report
```

## Assumptions

- The real LMS is not available.
- The local mock page represents the expected LMS assignment submission screen and page behavior.
- A student can have only one active submission per assignment.
- Resubmission replaces the previous active file.
- Teacher email delivery is represented by a stubbed notification event on the mock page.
- The 10 MB file size limit is treated as inclusive, so files larger than 10 MB are rejected.
- For this exercise, file validation is simulated on the client side based on extension and file size.

## What I Would Add With More Time

With more time and access to the real LMS, I would add:

- student and teacher login flows
- role-based permission checks
- backend/API validation for created submission records
- real email verification through a test mailbox or email service stub
- cross-browser coverage for Chrome, Firefox, Safari, and Edge
- more edge cases around slow network, interrupted upload, corrupted files, and repeated quick resubmissions
