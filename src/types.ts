/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Course {
  id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
  semester: string;
  instructor: string;
  description: string;
}

export interface Syllabus {
  courseId: string;
  outline: string[];
  gradingPolicy: {
    exams: number;
    tasks: number;
    project: number;
  };
  bibliography: string[];
  recommendedHoursPerWeek: number;
}

export interface StudyPlanItem {
  id: string;
  courseId: string;
  courseName: string;
  week: number;
  objective: string;
  estimatedTime: string;
  completed: boolean;
}

export interface ChatMessage {
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}
