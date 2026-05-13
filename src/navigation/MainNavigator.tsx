import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { FontFamily, FontSize } from '../constants/typography';
import HomeScreen from '../screens/home/HomeScreen';
import AssessmentListScreen from '../screens/assessment/AssessmentListScreen';
import QuestionnaireScreen from '../screens/assessment/QuestionnaireScreen';
import ResultScreen from '../screens/assessment/ResultScreen';
import SelfExamScreen from '../screens/self-exam/SelfExamScreen';
import ChatbotScreen from '../screens/chat/ChatbotScreen';
import { AssessmentStackParamList, MainTabParamList } from '../types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const AssessmentStack = createStackNavigator<AssessmentStackParamList>();

function AssessmentNavigator() {
  return (
    <AssessmentStack.Navigator screenOptions={{ headerShown: false }}>
      <AssessmentStack.Screen name="AssessmentList" component={AssessmentListScreen} />
      <AssessmentStack.Screen name="Questionnaire" component={QuestionnaireScreen} />
      <AssessmentStack.Screen name="Result" component={ResultScreen} />
    </AssessmentStack.Navigator>
  );
}

export default function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarIcon: ({ focused, color }) => {
          const iconMap: Record<string, keyof typeof Feather.glyphMap> = {
            Home: 'home',
            Assessment: 'clipboard',
            SelfExam: 'search',
            Chat: 'message-circle',
          };
          const iconName = iconMap[route.name] || 'home';
          return (
            <View style={styles.tabItem}>
              <Feather name={iconName} size={22} color={color} />
              {focused && (
                <Text style={[styles.tabLabel, { color }]}>
                  {route.name === 'SelfExam' ? 'Self Exam' : route.name}
                </Text>
              )}
            </View>
          );
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textHint,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Assessment" component={AssessmentNavigator} />
      <Tab.Screen name="SelfExam" component={SelfExamScreen} />
      <Tab.Screen name="Chat" component={ChatbotScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.surface,
    borderTopColor: Colors.surfaceAlt,
    borderTopWidth: 1,
    height: 60,
    paddingBottom: 8,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
  },
});
