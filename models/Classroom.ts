import mongoose, { Schema, model, models } from "mongoose";

export interface IClassroom {
  classCode: string;
  name: string;
  school: string;
  academicYear: string;
  teacherEmail?: string;
  teacherName?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const ClassroomSchema = new Schema<IClassroom>(
  {
    classCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    school: { type: String, required: true, trim: true, default: "SMP Negeri 8 Banda Aceh" },
    academicYear: { type: String, required: true, trim: true, default: "2026/2027", index: true },
    teacherEmail: { type: String, trim: true, lowercase: true, index: true },
    teacherName: { type: String, trim: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export default models.Classroom || model<IClassroom>("Classroom", ClassroomSchema);
