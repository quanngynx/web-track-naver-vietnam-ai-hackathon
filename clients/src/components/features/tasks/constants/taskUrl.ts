import { BASE_URL_SERVER } from "../../../../common/venv";

export const BASE = (route: string): string =>
  `${BASE_URL_SERVER}/api/tasks/${route}`;

