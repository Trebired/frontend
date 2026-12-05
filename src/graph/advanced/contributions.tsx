import { createLocalTranslator } from "./_shared.js";
import { buildContributionGraphModel, contributionCountText } from "./contributions_heatmap/model.js";
import { emptyCard, heatmapCard } from "./contributions_heatmap/render.js";
import { pill } from "./_shared.js";
import { InlineRow, Stack } from "#hzrmwbvgt2ax";
import type { contribution_day, contribution_summary, contributions_graph_props } from "./contributions_heatmap/types.js";

const STATS: Array<[keyof contribution_summary, string, string]> = [
  ["total_commits", "contributionCommitCount", "contributionCommitsCount"],
  ["active_days", "contributionActiveDayCount", "contributionActiveDaysCount"],
  ["repo_count", "contributionRepoCount", "contributionReposCount"],
];

function contributionStatsPills(data: contribution_summary, t: ReturnType<typeof createLocalTranslator>) {
  return (
    <InlineRow gap="xs2" wrap>
    {STATS.map(([field, singular, plural]) => (
          <span key={field}>{pill({ children: contributionCountText(t, Number(data[field]) || 0, singular, plural) })}</span>
    ))}
    </InlineRow>
  );
}

function contributions_graph(props: contributions_graph_props) {
  const localT = createLocalTranslator(import.meta.url, props.lang);
  const model = buildContributionGraphModel(props.data, localT, props.lang);
  return (
    <Stack gap="sm">
    {contributionStatsPills(props.data, localT)}
    {model.hasContributionData ? heatmapCard(model, props.container) : emptyCard(props, model)}
    </Stack>
  );
}

export default contributions_graph;
export type { contribution_day, contribution_summary };
