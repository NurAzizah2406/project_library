import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  searchQuery: string;
  selectedCategory: number | null;
  minRating: number | null;
}

const initialState: UiState = {
  searchQuery: '',
  selectedCategory: null,
  minRating: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<number | null>) => {
      state.selectedCategory = action.payload;
    },
    setMinRating: (state, action: PayloadAction<number | null>) => {
      state.minRating = action.payload;
    },
    resetFilters: (state) => {
      state.searchQuery = '';
      state.selectedCategory = null;
      state.minRating = null;
    },
  },
});

export const { setSearchQuery, setSelectedCategory, setMinRating, resetFilters } = uiSlice.actions;
export default uiSlice.reducer;
