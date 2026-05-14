import mongoose, { Schema, Document } from 'mongoose';

export interface IData extends Document {
  end_year: number | string;
  intensity: number | string;
  sector: string;
  topic: string;
  insight: string;
  url: string;
  region: string;
  start_year: number | string;
  impact: string | number;
  added: string;
  published: string;
  country: string;
  relevance: number | string;
  pestle: string;
  source: string;
  title: string;
  likelihood: number | string;
  city?: string;
  swot?: string;
}

const DataSchema: Schema = new Schema({
  end_year: { type: Schema.Types.Mixed },
  intensity: { type: Schema.Types.Mixed },
  sector: { type: String, default: "" },
  topic: { type: String, default: "" },
  insight: { type: String, default: "" },
  url: { type: String, default: "" },
  region: { type: String, default: "" },
  start_year: { type: Schema.Types.Mixed },
  impact: { type: Schema.Types.Mixed },
  added: { type: String, default: "" },
  published: { type: String, default: "" },
  country: { type: String, default: "" },
  relevance: { type: Schema.Types.Mixed },
  pestle: { type: String, default: "" },
  source: { type: String, default: "" },
  title: { type: String, default: "" },
  likelihood: { type: Schema.Types.Mixed },
  city: { type: String, default: "" },
  swot: { type: String, default: "" }
}, { strict: false }); // strict: false allows dynamic fields

const Data = mongoose.models.Data || mongoose.model<IData>('Data', DataSchema);

export default Data;
