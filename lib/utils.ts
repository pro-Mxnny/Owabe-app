export type PollResult = {
  poll_id: string;
  option_id: string;
  label: string;
  position: number;
  votes: number | string;
};

export function summariseResults(rows: PollResult[]) {
  const total = rows.reduce((sum, row) => sum + Number(row.votes || 0), 0);
  return {
    total,
    options: rows.map((row) => {
      const votes = Number(row.votes || 0);
      return { ...row, votes, percentage: total ? Math.round((votes / total) * 100) : 0 };
    }),
  };
}

export function getSiteUrl(host?: string | null, protocol?: string | null) {
  if (host) {
    const forwardedProtocol = protocol || (process.env.VERCEL ? "https" : "http");
    return `${forwardedProtocol}://${host}`;
  }
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}
