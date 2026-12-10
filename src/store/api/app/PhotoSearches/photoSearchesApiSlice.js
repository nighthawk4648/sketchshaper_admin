import { apiSlice } from "@/store/api/apiSlice";

export const photoSearchesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPhotoSearches: builder.query({
      query: ({ page = 1, limit = 20, guess = "" } = {}) =>
        `photo-searches?page=${page}&limit=${limit}&guess=${encodeURIComponent(guess)}`,
      providesTags: ["photoSearches"],
    }),
    getPhotoSearchStats: builder.query({
      query: () => "photo-searches/stats",
      providesTags: ["photoSearches"],
    }),
  }),
});

export const { useGetPhotoSearchesQuery, useGetPhotoSearchStatsQuery } = photoSearchesApiSlice;
