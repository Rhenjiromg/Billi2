import "dotenv/config";

export default {
  expo: {
    name: "Billi",
    slug: "billi",
    extra: {
      API_URL: process.env.API_URL,
      eas: {
        projectId: "0be8bb7a-5a6c-484a-a258-c89dbf0b5060",
      },
    },
    android: { package: "com.tester.billi" },
  },
};
