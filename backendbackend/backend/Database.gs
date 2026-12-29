/**
 * Database.gs - Optional Google Sheets User & Credit Ledger
 * Requires Script Property: SHEET_ID
 */

function getDbSheet(tabName) {
  const sheetId = getSecret("SHEET_ID");
  if (!sheetId) throw new Error("SHEET_ID not configured in Script Properties.");
  const ss = SpreadsheetApp.openById(sheetId);
  let sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
    if (tabName === "Users") {
      sheet.appendRow(["Email", "Credits", "LastActive", "Plan"]);
    }
  }
  return sheet;
}

function getUserBalance(email) {
  if (!email) return { success: false, error: "Email required" };
  const sheet = getDbSheet("Users");
  const rows = sheet.getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0].toString().toLowerCase() === email.toLowerCase()) {
      return { success: true, email: rows[i][0], credits: Number(rows[i][1]), plan: rows[i][3] };
    }
  }

  // Create new user with 5 free starter credits
  sheet.appendRow([email.toLowerCase(), 5, new Date().toISOString(), "Free"]);
  return { success: true, email: email.toLowerCase(), credits: 5, plan: "Free" };
}

function deductCredit(email) {
  const sheet = getDbSheet("Users");
  const rows = sheet.getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0].toString().toLowerCase() === email.toLowerCase()) {
      const current = Number(rows[i][1]);
      if (current <= 0) return { success: false, error: "Out of credits" };
      sheet.getRange(i + 1, 2).setValue(current - 1);
      sheet.getRange(i + 1, 3).setValue(new Date().toISOString());
      return { success: true, remaining: current - 1 };
    }
  }
  return { success: false, error: "User not found" };
}
