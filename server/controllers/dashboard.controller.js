import mongoose from 'mongoose';
import Interview from '../models/Interview.js';
import JobApplication from '../models/JobApplication.js';
import { APPLICATION_STATUSES } from '../utils/constants.js';
import { buildTrend, computeFunnel, trendWindow } from '../utils/analytics.js';

// Every number here is calculated from the user's own records. Nothing is sample data.
export async function getSummary(req, res) {
  const ownerId = new mongoose.Types.ObjectId(req.user.id);
  const now = new Date();
  const applicationIds = await JobApplication.distinct('_id', { owner: ownerId });
  const upcomingFilter = { application: { $in: applicationIds }, outcome: 'Pending', scheduledAt: { $gte: now } };

  const [statusRows, scheduledCount, upcomingInterviews, recentActivity, histories] = await Promise.all([
    JobApplication.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Interview.countDocuments(upcomingFilter),
    Interview.find(upcomingFilter)
      .sort({ scheduledAt: 1 })
      .limit(5)
      .populate({ path: 'application', select: 'companyName jobTitle status' }),
    JobApplication.find({ owner: ownerId }).sort({ updatedAt: -1 }).limit(8).select('companyName jobTitle status updatedAt'),
    JobApplication.find({ owner: ownerId }).select('status statusHistory.status').lean(),
  ]);

  // Start every status at zero, so a status with no applications still appears in the chart.
  const counts = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  for (const row of statusRows) counts[row._id] = row.count;

  // Rates come from status history, so they are exact (see computeFunnel).
  const rates = computeFunnel(histories);
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  res.json({
    totals: {
      total,
      applied: rates.appliedCount,
      interviewsScheduled: scheduledCount,
      offers: counts.Offer,
      rejected: counts.Rejected,
    },
    statusBreakdown: APPLICATION_STATUSES.map((status) => ({ status, count: counts[status] })),
    rates: {
      successRate: rates.successRate,
      interviewConversionRate: rates.interviewConversionRate,
      offerConversionRate: rates.offerConversionRate,
    },
    funnel: rates.funnel,
    upcomingInterviews,
    recentActivity,
  });
}

// Applications per week or per month over the last 12 periods, in the user's own time zone.
export async function getTrends(req, res) {
  const period = req.query.period === 'monthly' ? 'monthly' : 'weekly';
  const timeZone = typeof req.query.tz === 'string' && req.query.tz ? req.query.tz : 'UTC';
  const now = new Date();
  const { since } = trendWindow(now, period, timeZone);

  const rows = await JobApplication.find({ owner: req.user.id, appliedDate: { $gte: since } })
    .select('appliedDate')
    .lean();

  res.json({
    period,
    timeZone,
    points: buildTrend(rows.map((row) => row.appliedDate), { period, timeZone, now }),
  });
}
