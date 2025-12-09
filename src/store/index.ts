import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import appSlice from './slices/appSlice';
import usersSlice from './slices/usersSlice';
import paymentsSlice from './slices/paymentsSlice';
import merchantsSlice from './slices/merchantsSlice';

export const store = configureStore({
    reducer: {
        app: appSlice,
        users: usersSlice,
        payments: paymentsSlice,
        merchants: merchantsSlice,
    },
    middleware: getDefaultMiddleware =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ['persist/PERSIST'],
            },
        }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
