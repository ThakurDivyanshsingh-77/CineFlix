import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    favorites: {
      type: [String],
      default: [],
    },
    lastViewed: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    favorites: this.favorites,
    lastViewed: this.lastViewed || undefined,
  };
};

const User = mongoose.model("User", userSchema);

export default User;
