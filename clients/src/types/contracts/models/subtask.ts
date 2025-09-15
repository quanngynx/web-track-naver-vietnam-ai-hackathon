export interface SubTaskModel {
  _id: string;
  title: string;
  status: "pending" | "completed";
  parentTaskId: string;
  createdAt: Date;
  updatedAt: Date;
}
