import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Toolbar, Switch, FormControlLabel, Tabs, Tab } from '@mui/material';
import {
    Brightness4,
    Brightness7,
    Dashboard,
    Payment,
    AccountBalanceWallet,
    Business,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../../store';
import { setTheme } from '../../store/slices/appSlice';
import {
    StyledRoot,
    StyledAppBar,
    StyledTitle,
    StyledThemeToggle,
    StyledContainer,
    StyledNavBox,
} from './Layout.styles';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const theme = useAppSelector(state => state.app.theme);

    const handleThemeChange = () => {
        dispatch(setTheme(theme === 'light' ? 'dark' : 'light'));
    };

    const getTabValue = () => {
        const path = location.pathname;
        if (path === '/' || path === '/dashboard') return 0;
        if (path === '/collect-payment') return 1;
        if (path === '/payments') return 2;
        if (path === '/merchants') return 3;
        return 0;
    };

    const handleTabChange = (
        _event: React.SyntheticEvent,
        newValue: number
    ) => {
        switch (newValue) {
            case 0:
                navigate('/dashboard');
                break;
            case 1:
                navigate('/collect-payment');
                break;
            case 2:
                navigate('/payments');
                break;
            case 3:
                navigate('/merchants');
                break;
            default:
                navigate('/dashboard');
        }
    };

    return (
        <StyledRoot>
            <StyledAppBar position="static">
                <Toolbar>
                    <StyledTitle variant="h6" component="div">
                        Stripe CashApp
                    </StyledTitle>
                    <StyledNavBox>
                        <Tabs
                            value={getTabValue()}
                            onChange={handleTabChange}
                            textColor="inherit"
                            indicatorColor="secondary"
                            sx={{ minHeight: 'auto' }}
                        >
                            <Tab
                                icon={<Dashboard />}
                                iconPosition="start"
                                label="Dashboard"
                                sx={{ minHeight: 'auto', color: 'inherit' }}
                            />
                            <Tab
                                icon={<AccountBalanceWallet />}
                                iconPosition="start"
                                label="Collect Payment"
                                sx={{ minHeight: 'auto', color: 'inherit' }}
                            />
                            <Tab
                                icon={<Payment />}
                                iconPosition="start"
                                label="Payments"
                                sx={{ minHeight: 'auto', color: 'inherit' }}
                            />
                            <Tab
                                icon={<Business />}
                                iconPosition="start"
                                label="Merchants"
                                sx={{ minHeight: 'auto', color: 'inherit' }}
                            />
                        </Tabs>
                    </StyledNavBox>
                    <StyledThemeToggle>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={theme === 'dark'}
                                    onChange={handleThemeChange}
                                    icon={<Brightness7 />}
                                    checkedIcon={<Brightness4 />}
                                />
                            }
                            label=""
                        />
                    </StyledThemeToggle>
                </Toolbar>
            </StyledAppBar>
            <StyledContainer maxWidth="lg">{children}</StyledContainer>
        </StyledRoot>
    );
};

export default Layout;
