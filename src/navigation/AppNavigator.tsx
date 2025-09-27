import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';

import { BookDetailScreen, BooksList } from '../screens';

const Stack = createStackNavigator();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Library">
        <Stack.Screen
          name="Library"
          component={BooksList}
          options={{ title: 'My Books List' }}
        />

        <Stack.Screen
          name="BookDetails"
          component={BookDetailScreen}
          options={({}) => ({})}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
