import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {SplashPanel} from '../panels/SplashPanel';
import {OnboardingPanel} from '../panels/OnboardingPanel';
import {LocationDetailsPanel} from '../panels/LocationDetailsPanel';
import {AnimalDetailsPanel} from '../panels/AnimalDetailsPanel';
import {MyAnimalFormPanel} from '../panels/MyAnimalFormPanel';
import {QuizIntroPanel} from '../panels/QuizIntroPanel';
import {QuizPlayPanel} from '../panels/QuizPlayPanel';
import {QuizResultsPanel} from '../panels/QuizResultsPanel';
import {RanchSprintPlayPanel} from '../panels/RanchSprintPlayPanel';
import {HubTabs} from './HubTabs';
import {RootStackParams} from './RouteTypes';
import {palette} from '../core/palette';

const Stack = createNativeStackNavigator<RootStackParams>();

export const RootStack: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      animation: 'fade',
      contentStyle: {backgroundColor: palette.backdrop},
    }}>
    <Stack.Screen name="Splash" component={SplashPanel} />
    <Stack.Screen name="Onboarding" component={OnboardingPanel} />
    <Stack.Screen name="Hub" component={HubTabs} />
    <Stack.Screen name="LocationDetails" component={LocationDetailsPanel} />
    <Stack.Screen name="AnimalDetails" component={AnimalDetailsPanel} />
    <Stack.Screen
      name="MyAnimalForm"
      component={MyAnimalFormPanel}
      options={{animation: 'slide_from_bottom', presentation: 'modal'}}
    />
    <Stack.Screen name="QuizIntro" component={QuizIntroPanel} />
    <Stack.Screen name="QuizPlay" component={QuizPlayPanel} />
    <Stack.Screen name="QuizResults" component={QuizResultsPanel} />
    <Stack.Screen name="RanchSprintPlay" component={RanchSprintPlayPanel} />
  </Stack.Navigator>
);
