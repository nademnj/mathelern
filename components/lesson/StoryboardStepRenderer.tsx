import type { StoryboardBeat } from "@/lib/content/lessonSchema";
import { resolveLocalizedString, resolveLocalizedStringArray, type LocalizedString } from "@/lib/i18n/types";
import { useLocale } from "@/lib/i18n/LocaleContext";
import {
  NumberLineViz,
  FractionBarViz,
  EquationStepReveal,
  AreaGridViz,
  AngleViz,
  CoordinatePlaneViz,
  BarModelViz,
  TreeDiagramViz,
  LessonIntroViz,
  AnimatedCurveViz,
} from "@/components/visuals/VizRegistry";

// Thin dispatcher: storyboard beat -> the matching Viz component. A switch
// (not a generic lookup) keeps each branch's props type-checked against the
// component it's paired with. Beat props can be bilingual ({de,fr}) per
// lib/content/lessonSchema.ts -- resolved to a plain string per the current
// locale right here, so every Viz component below keeps its existing
// plain-string prop types unchanged.
export function StoryboardStepRenderer({ beat }: { beat: StoryboardBeat }) {
  const { locale } = useLocale();
  const r = (v: LocalizedString | undefined) => (v === undefined ? undefined : resolveLocalizedString(v, locale));

  switch (beat.component) {
    case "NumberLineViz":
      return <NumberLineViz {...beat.props} highlightLabel={r(beat.props.highlightLabel)} />;
    case "FractionBarViz":
      return <FractionBarViz {...beat.props} label={r(beat.props.label)} />;
    case "EquationStepReveal":
      return (
        <EquationStepReveal
          steps={beat.props.steps.map((s) => ({ label: r(s.label) ?? "", expression: r(s.expression) ?? "" }))}
        />
      );
    case "AreaGridViz":
      return <AreaGridViz {...beat.props} />;
    case "AngleViz":
      return <AngleViz {...beat.props} label={r(beat.props.label)} />;
    case "CoordinatePlaneViz":
      return (
        <CoordinatePlaneViz {...beat.props} points={beat.props.points.map((p) => ({ ...p, label: r(p.label) }))} />
      );
    case "BarModelViz":
      return (
        <BarModelViz {...beat.props} parts={beat.props.parts.map((p) => ({ ...p, label: r(p.label) ?? "" }))} />
      );
    case "TreeDiagramViz":
      return (
        <TreeDiagramViz
          {...beat.props}
          branches={beat.props.branches.map((b) => ({ ...b, label: r(b.label) ?? "" }))}
          secondBranches={beat.props.secondBranches.map((b) => ({ ...b, label: r(b.label) ?? "" }))}
        />
      );
    case "LessonIntroViz":
      return (
        <LessonIntroViz
          {...beat.props}
          heading={r(beat.props.heading) ?? ""}
          body={r(beat.props.body)}
          items={beat.props.items ? resolveLocalizedStringArray(beat.props.items, locale) : undefined}
        />
      );
    case "AnimatedCurveViz":
      return <AnimatedCurveViz {...beat.props} label={r(beat.props.label)} markVertex={r(beat.props.markVertex)} />;
    default:
      return null;
  }
}
