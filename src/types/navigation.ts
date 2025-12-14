import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';

// Root Stack
export type RootStackParamList = {
    Main: NavigatorScreenParams<MainTabParamList>;
    MovieDetail: { movieId: string; title: string };
    Auth: NavigatorScreenParams<AuthStackParamList>;
    Stats: undefined;
};

// Main Bottom Tabs
export type MainTabParamList = {
    Home: undefined;
    Search: undefined;
    Watchlist: undefined;
    Profile: undefined;
};

// Auth Stack
export type AuthStackParamList = {
    SignIn: undefined;
    SignUp: undefined;
};

// Screen Props Types
export type RootStackScreenProps<T extends keyof RootStackParamList> =
    NativeStackScreenProps<RootStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> =
    CompositeScreenProps<
        BottomTabScreenProps<MainTabParamList, T>,
        RootStackScreenProps<keyof RootStackParamList>
    >;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
    CompositeScreenProps<
        NativeStackScreenProps<AuthStackParamList, T>,
        RootStackScreenProps<keyof RootStackParamList>
    >;

// Declaration merging for useNavigation hook
declare global {
    namespace ReactNavigation {
        interface RootParamList extends RootStackParamList { }
    }
}
