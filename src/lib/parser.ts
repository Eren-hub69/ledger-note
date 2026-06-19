export interface Transaction {
  id: string;
  date: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  tags: string[];
  rawLine: string;
  lineNumber: number;
}

export interface ParsedLedger {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
  transactions: Transaction[];
  categories: { [tag: string]: number };
  recentActivities: Transaction[];
}

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
  'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
];

// Checks if a line is a date header (e.g. "June 16, 2026" or "16/06/2026")
function isDateLine(line: string): boolean {
  const trimmed = line.trim().toLowerCase();
  if (!trimmed) return false;

  // Pattern A: Match numeric dates like YYYY-MM-DD or DD/MM/YYYY
  const numericDatePattern = /^\d{1,4}[-/]\d{1,2}[-/]\d{1,4}$/;
  if (numericDatePattern.test(trimmed)) return true;

  // Pattern B: Match words like "June 15, 2026" or "15 June"
  const words = trimmed.split(/[\s,]+/);
  const containsMonth = words.some(word => MONTHS.includes(word));
  const hasYearOrDay = words.some(word => /^\d{1,4}(?:st|nd|rd|th)?$/.test(word));

  return containsMonth && hasYearOrDay;
}

export function parseLedgerText(text: string): ParsedLedger {
  const lines = text.split('\n');
  let currentDate = 'No Date';
  let totalIncome = 0;
  let totalExpenses = 0;
  
  const transactions: Transaction[] = [];
  const categories: { [tag: string]: number } = {};

  // Regex matches: [sign] [optional space] [optional $] [amount] [optional space] [description and tags]
  // Matches: "- $45.50 groceries #food" or "+ 1200 salary"
  const transactionRegex = /^([+-])\s*\$*\s*([\d,]+(?:\.\d{1,2})?)\s*(.*)$/;

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    // 1. If it's a date line, update the currentDate context
    if (isDateLine(trimmed)) {
      currentDate = trimmed;
      return;
    }

    // 2. If it's a transaction, parse it
    const match = trimmed.match(transactionRegex);
    if (match) {
      const sign = match[1];
      const amountStr = match[2].replace(/,/g, ''); // strip commas
      const amount = parseFloat(amountStr);
      if (isNaN(amount)) return;

      const rest = match[3] || '';
      
      // Parse out hashtags (categories)
      const tagRegex = /#(\w+)/g;
      const tags: string[] = [];
      let tagMatch;
      while ((tagMatch = tagRegex.exec(rest)) !== null) {
        tags.push(tagMatch[1].toLowerCase());
      }

      // Clean the description (remove the tags and extra spacing)
      let description = rest.replace(/#\w+/g, '').replace(/\s+/g, ' ').trim();
      if (!description) {
        description = sign === '+' ? 'Income' : 'Expense';
      }

      const type = sign === '+' ? 'income' : 'expense';

      if (type === 'income') {
        totalIncome += amount;
      } else {
        totalExpenses += amount;
        
        // Group expenses into categories based on tags
        if (tags.length > 0) {
          tags.forEach(tag => {
            categories[tag] = (categories[tag] || 0) + amount;
          });
        } else {
          categories['uncategorized'] = (categories['uncategorized'] || 0) + amount;
        }
      }

      transactions.push({
        id: `${index}-${type}-${amount}`,
        date: currentDate,
        type,
        amount,
        description,
        tags,
        rawLine,
        lineNumber: index + 1
      });
    }
  });

  const balance = totalIncome - totalExpenses;
  const recentActivities = [...transactions].reverse().slice(0, 5);

  return {
    balance,
    totalIncome,
    totalExpenses,
    transactions,
    categories,
    recentActivities
  };
}

export const DEMO_LEDGER = `June 15, 2026
+ $3,200 Monthly Salary
- $45.50 Organic Groceries #food
- $12.00 Ride to Office #transport
- $5.75 Morning Coffee #food

June 16, 2026
- $75.00 Electricity Bill #utilities
- $15.50 Cinema Ticket #entertainment
- $120.00 New running shoes #shopping #fitness

June 17, 2026
+ $150.00 Freelance Design Work
- $22.40 Family Dinner #food
`;