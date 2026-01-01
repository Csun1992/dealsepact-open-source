import { getDefaultOutline, OUTLINE_KEY } from "~/lib/types/default-outline";
import MapUtil from "~/lib/utils/map-util";
import getQuestions from "~/server/api/questions";

export default async function main() {
  const dan_questions = getQuestions(OUTLINE_KEY.DAN);
  const duplicates = Array.from(
    MapUtil.groupBy(dan_questions, (q) => q.questionKey).values(),
  )
    .filter((questions) => questions.length > 1)
    .map((questions) => questions[0]!.questionKey);
  console.log("duplicates =", duplicates);

  const outline = getDefaultOutline(true, OUTLINE_KEY.DAN);
  const outlineSections = Object.keys(outline);
  const questionsWithoutMatchingSection = dan_questions.filter(
    (q) => !q.sections.some((section) => outlineSections.includes(section)),
  );
  console.log(
    "questionsWithoutMatchingSection",
    questionsWithoutMatchingSection,
  );

  const sectionsWithoutQuestions = outlineSections.filter(
    (section) =>
      !dan_questions.some((q) => q.sections.includes(section)) &&
      !outline[section]!.every((s) =>
        s.content.every((c) => c.instructionAsContentConstant),
      ),
  );
  console.log("sectionsWithoutQuestions", sectionsWithoutQuestions);
}
