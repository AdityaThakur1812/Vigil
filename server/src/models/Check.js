import mongoose from "mongoose";

const checkSchema = new mongoose.Schema({
  monitor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Monitor",
    required: true,
  },

  status: {
    type: String,
    enum: ["up", "down"],
    required: true,
  },

  statusCode: {
    type: Number,
    default: null,
  },

  responseTimeMs: {
    type: Number,
    default: null,
  },

  error : {
    type : String,
    default : null,
  },

  checkedAt : {
    type : Date,
    default : Date.now,
  },
});

checkSchema.index({monitor :1,checkedAt: -1});

checkSchema.index({checkedAt : -1,expireAfterSeconds : 60 * 60 * 60 * 24});

const Check = mongoose.model("Check",checkSchema);

export default Check;
