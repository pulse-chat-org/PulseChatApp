export type ProfileImageFile = {
  uri: string;
  name: string;
  type: string;
};

export type UserProfileUpdateRequest = {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  avatar?: ProfileImageFile;
};
