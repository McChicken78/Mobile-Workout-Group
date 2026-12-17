import { Alert, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from '@/context/AuthProvider'

import dayjs from "dayjs";

export default function Home() {
   const { profile } = useAuth();
   



   return (
      <SafeAreaView className="flex-1 bg-[#FFF5F6]">
         <View className="flex-1 justif y-between mt-4">
            <View className="flex flex-col">
               <Text className="text-lg font-semibold text-neutral-600">
                  {dayjs().format("dddd, MMM D")}
               </Text>
               <Text className="text-xl font-semibold text-neutral-700">
                  {profile?.display_name}
               </Text>
            </View>

         </View>

      </SafeAreaView>
   );
}
