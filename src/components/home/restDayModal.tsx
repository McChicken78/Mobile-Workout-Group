import { useState } from "react";
import { ActivityIndicator, Pressable, Text } from "react-native";
import { BottomSheet } from "@/components/ui/bottomSheet";

type Props = {
   visible: boolean;
   onClose: () => void;
   onConfirm: () => Promise<void>;
   top?: number;
};

export function RestDayModal({ visible, onClose, onConfirm, top }: Props) {
   const [saving, setSaving] = useState(false);

   async function handleConfirm() {
      setSaving(true);
      try {
         await onConfirm();
      } finally {
         setSaving(false);
      }
   }

   return (
      <BottomSheet visible={visible} onClose={onClose} top={top}>
         <Text className="mt-2 text-3xl font-bold tracking-tight text-[#1A0B10]">Take a rest day?</Text>
         <Text className="mt-1 text-base text-[#6E6468]">
            Today will be logged as a rest day.
         </Text>

         <Pressable
            onPress={handleConfirm}
            disabled={saving}
            className="mt-6 items-center justify-center rounded-2xl bg-[#C94358] py-4 active:opacity-80"
         >
            {saving ? (
               <ActivityIndicator color="white" />
            ) : (
               <Text className="text-base font-bold text-white">Log rest day</Text>
            )}
         </Pressable>
      </BottomSheet>
   );
}
