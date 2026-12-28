import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthProvider";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { StreakCard, type DayStatus, type WeekDay } from "@/components/home/streakCard";
import { Workout } from '@/types/workout';
import { RestDayModal } from "@/components/home/restDayModal";

import { supabase } from "@/lib/supabase";
import dayjs from "dayjs";

// The week starts on Sunday, matching dayjs's startOf("week")
const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

// Shown until this week's workouts load
const EMPTY_WEEK: WeekDay[] = DAY_LABELS.map((label, i) => ({
   label,
   status: "unlogged",
   isToday: i === dayjs().day(),
}));

// Placeholder data until the screen is wired up
const CREW = [
   { name: "Jordan", lastLogged: "Logged today", streak: 18, color: "#5B8DEF" },
   { name: "Maya", lastLogged: "Logged today", streak: 12, color: "#F2A541" },
   { name: "Sam", lastLogged: "2 days ago", streak: 4, color: "#4CB782" },
];

const cardShadow = {
   shadowColor: "#C94358",
   shadowOpacity: 0.12,
   shadowRadius: 16,
   shadowOffset: { width: 0, height: 6 },
   elevation: 4,
};

export default function Home() {
   const { profile } = useAuth();
   const [week, setWeek] = useState<WeekDay[]>(EMPTY_WEEK);
   const [showRestDay, setShowRestDay] = useState(false);
   // The log buttons' top edge on screen, so the sheet can slide up to it
   const buttonsRef = useRef<ComponentRef<typeof View>>(null);
   const [sheetTop, setSheetTop] = useState<number | undefined>(undefined);

   function openRestDay() {
      buttonsRef.current?.measureInWindow((_x, y) => {
         setSheetTop(y);
         setShowRestDay(true);
      });
   }

   const name = profile?.first_name || profile?.display_name || "";
   const initial = name.charAt(0).toUpperCase();
   const userId = profile?.user_id;

   useEffect(() => {
      // Wait for the profile to load before querying
      if (!userId) return;

      async function initializeData() {
         const today = dayjs();
         const sunday = today.startOf("week");

         const { data, error } = await supabase
            .from("logged_workout")
            .select("workout_date, type_id")
            .eq("user_id", userId)
            .gte("workout_date", sunday.format("YYYY-MM-DD"))
            .lte("workout_date", today.endOf("week").format("YYYY-MM-DD"));

         if (error) {
            console.warn("Couldn't load this week's workouts:", error.message);
            return;
         }
         if (data.length > 7){
            console.warn("Too many entries for this week: ", data.length)
            return;
         }

         // One entry per day, Sunday to Saturday
         const days: WeekDay[] = DAY_LABELS.map((label, i) => {
            const date = sunday.add(i, "day");
            const logged = data.find((row) => row.workout_date === date.format("YYYY-MM-DD"));

            let status: DayStatus = "unlogged";
            if(logged && logged.type_id === 9){
               status = 'rest'
            }
            else if(logged && logged.type_id !== 9){
               status = 'done'
            }
            else if(date.isBefore(dayjs(profile?.create_at), "day")){
               status = 'invalid'
            }
            else{
               status = 'unlogged'
            }

            return { label, status, isToday: date.isSame(today, "day") };
         });

         setWeek(days);
      }

      initializeData();
   }, [userId]);

   // Already logged a workout or rest day today
   const todayLogged = week.some((day) => day.isToday && (day.status === "done" || day.status === "rest"));

   async function handleLogWorkout(workout: Workout): Promise<void> {
      const { error } = await supabase.from("logged_workout").insert(workout);

      if (error) {
         console.warn("Couldn't log workout:", error.message);
         return;
      }

      // Mark today on the streak card without reloading the week
      const status: DayStatus = workout.type_id === 9 ? "rest" : "done";
      setWeek((days) => days.map((day) => (day.isToday ? { ...day, status } : day)));
   }

   async function handleLogRestDay(): Promise<void> {
      if (!userId) return;

      await handleLogWorkout({
         user_id: userId,
         type_id: 9,
         workout_date: dayjs().format("YYYY-MM-DD"),
         notes: "",
      });
      setShowRestDay(false);
   }

   return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-[#FFF5F6]">
         {/* Bottom padding keeps the last card clear of the floating navbar */}
         <ScrollView contentContainerClassName="px-5 pt-4 pb-36" showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View className="flex-row items-center justify-between">
               <View>
                  <Text className="text-sm font-semibold text-neutral-500">
                     {dayjs().format("dddd, MMM D")}
                  </Text>
                  <Text className="mt-0.5 text-2xl font-bold text-neutral-900">
                     Hi, {name}
                  </Text>
               </View>

               <LinearGradient
                  colors={["#F2994A", "#DC5863"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                     width: 48,
                     height: 48,
                     borderRadius: 24,
                     borderWidth: 2,
                     borderColor: "white",
                     alignItems: "center",
                     justifyContent: "center",
                  }}
               >
                  <Text className="text-lg font-bold text-white">{initial}</Text>
               </LinearGradient>
            </View>

            <View className="mt-5">
               <StreakCard streak={profile?.streak ?? 0} weeklyGoal={profile?.weekly_goal ?? 4} week={week} />
            </View>

            {/* Log buttons */}
            <View ref={buttonsRef} className="mt-4 flex-row gap-3">
               <Pressable
                  onPress={openRestDay}
                  disabled={todayLogged}
                  className={`flex-1 items-center justify-center rounded-2xl border border-[#F1D9DC] bg-white py-4 ${todayLogged ? "opacity-50" : ""}`}
               >
                  <Text className="text-base font-semibold text-neutral-600">Rest day</Text>
               </Pressable>
               <Pressable
                  className="flex-[2] flex-row items-center justify-center gap-2 rounded-2xl bg-[#C94358] py-4"
                  style={cardShadow}
               >
                  <Ionicons name="add" size={22} color="white" />
                  <Text className="text-base font-bold text-white">Log today</Text>
               </Pressable>
            </View>

            {/* Crew */}
            <View className="mt-4 rounded-3xl bg-white px-5 pb-2 pt-5" style={cardShadow}>
               <View className="mb-2 flex-row items-center justify-between">
                  <Text className="text-lg font-bold text-neutral-900">Kettle Crew</Text>
                  <Pressable>
                     <Text className="text-sm font-bold text-[#C94358]">See all</Text>
                  </Pressable>
               </View>

               {CREW.map((member, index) => (
                  <View
                     key={member.name}
                     className={`flex-row items-center py-3 ${index > 0 ? "border-t border-neutral-100" : ""}`}
                  >
                     <View
                        className="h-11 w-11 items-center justify-center rounded-full"
                        style={{ backgroundColor: member.color }}
                     >
                        <Text className="text-base font-bold text-white">{member.name.charAt(0)}</Text>
                     </View>

                     <View className="ml-3 flex-1">
                        <Text className="text-base font-semibold text-neutral-900">{member.name}</Text>
                        <Text className="text-sm text-neutral-500">{member.lastLogged}</Text>
                     </View>

                     <View className="flex-row items-center gap-1 rounded-full bg-[#FFF1E3] px-3 py-1">
                        <Ionicons name="flame" size={13} color="#F2994A" />
                        <Text className="text-sm font-bold text-[#B86A2B]">{member.streak}</Text>
                     </View>
                  </View>
               ))}
            </View>
         </ScrollView>

         <RestDayModal visible={showRestDay} onClose={() => setShowRestDay(false)} onConfirm={handleLogRestDay} top={sheetTop} />
      </SafeAreaView>
   );
}
