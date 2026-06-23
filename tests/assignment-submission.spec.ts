import { test, expect, Page } from '@playwright/test';
import path from 'path';

const mockPagePath = path.resolve(__dirname, '../mocks/assignment-submission-page.html');

const fixtures = {
  validPdf: path.resolve(__dirname, '../fixtures/valid-assignment.pdf'),
  validDocx: path.resolve(__dirname, '../fixtures/valid-assignment.docx'),
  validJpg: path.resolve(__dirname, '../fixtures/valid-image.jpg'),
  validPng: path.resolve(__dirname, '../fixtures/valid-image.png'),
  unsupportedTxt: path.resolve(__dirname, '../fixtures/unsupported-file.txt'),
  oversizedPdf: path.resolve(__dirname, '../fixtures/oversized-file.pdf')
};

async function openAssignmentPage(page: Page): Promise<void> {
  await page.goto(`file://${mockPagePath}`);

  // Basic page-level check to make sure every test starts from the expected assignment screen.
  await expect(page.getByTestId('assignment-title')).toHaveText('Algebra I — Final Assignment');
}

test.describe('Assignment Submission', () => {
  test.beforeEach(async ({ page }) => {
    // Each test reloads the mock page, so submissions do not leak between tests.
    await openAssignmentPage(page);
  });

  test('student can submit a valid PDF assignment', async ({ page }) => {
    await page.getByTestId('assignment-file-input').setInputFiles(fixtures.validPdf);
    await page.getByTestId('submit-assignment-button').click();

    await expect(page.getByTestId('submission-message')).toHaveText('Assignment submitted successfully.');
    await expect(page.getByTestId('current-submission-file')).toHaveText('valid-assignment.pdf');
    await expect(page.getByTestId('teacher-notification-status')).toHaveAttribute('data-sent', 'true');
  });

  test('student can submit all supported file types', async ({ page }) => {
    const supportedFiles = [
      { path: fixtures.validPdf, name: 'valid-assignment.pdf' },
      { path: fixtures.validDocx, name: 'valid-assignment.docx' },
      { path: fixtures.validJpg, name: 'valid-image.jpg' },
      { path: fixtures.validPng, name: 'valid-image.png' }
    ];

    for (const file of supportedFiles) {
      await page.getByTestId('assignment-file-input').setInputFiles(file.path);
      await page.getByTestId('submit-assignment-button').click();

      await expect(page.getByTestId('submission-message')).toHaveText('Assignment submitted successfully.');
      await expect(page.getByTestId('current-submission-file')).toHaveText(file.name);
      await expect(page.getByTestId('teacher-notification-status')).toHaveAttribute('data-sent', 'true');
    }
  });

  test('student cannot submit without selecting a file', async ({ page }) => {
    await page.getByTestId('submit-assignment-button').click();

    await expect(page.getByTestId('submission-message')).toHaveText('Please select a file before submitting.');
    await expect(page.getByTestId('submission-summary')).toBeHidden();
  });

  test('unsupported file type is rejected', async ({ page }) => {
    await page.getByTestId('assignment-file-input').setInputFiles(fixtures.unsupportedTxt);
    await page.getByTestId('submit-assignment-button').click();

    await expect(page.getByTestId('submission-message')).toHaveText(
      'Unsupported file type. Please upload PDF, DOCX, JPG, or PNG.'
    );
    await expect(page.getByTestId('submission-summary')).toBeHidden();
  });

  test('file larger than 10 MB is rejected', async ({ page }) => {
    await page.getByTestId('assignment-file-input').setInputFiles(fixtures.oversizedPdf);
    await page.getByTestId('submit-assignment-button').click();

    await expect(page.getByTestId('submission-message')).toHaveText('File size exceeds the 10 MB limit.');
    await expect(page.getByTestId('submission-summary')).toBeHidden();
  });

  test('resubmission replaces the previous assignment file', async ({ page }) => {
    await page.getByTestId('assignment-file-input').setInputFiles(fixtures.validPdf);
    await page.getByTestId('submit-assignment-button').click();

    await expect(page.getByTestId('current-submission-file')).toHaveText('valid-assignment.pdf');

    await page.getByTestId('assignment-file-input').setInputFiles(fixtures.validDocx);
    await page.getByTestId('submit-assignment-button').click();

    await expect(page.getByTestId('submission-message')).toHaveText('Assignment submitted successfully.');
    await expect(page.getByTestId('current-submission-file')).toHaveText('valid-assignment.docx');

    // The page has only one active submission field, so the first file should no longer be shown as current.
    await expect(page.getByTestId('current-submission-file')).not.toHaveText('valid-assignment.pdf');
  });

  test('teacher notification is triggered only after a successful submission', async ({ page }) => {
    await expect(page.getByTestId('teacher-notification-status')).toBeHidden();

    await page.getByTestId('assignment-file-input').setInputFiles(fixtures.validPng);
    await page.getByTestId('submit-assignment-button').click();

    await expect(page.getByTestId('teacher-notification-status')).toBeVisible();
    await expect(page.getByTestId('teacher-notification-status')).toHaveAttribute('data-sent', 'true');
  });
});
