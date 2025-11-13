import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MainStackParamList } from "./MainStacks";
import { Text, View } from "react-native";
import React, { useState } from "react";
import AddingName from "./receipt components/AddingNames";
import FinalScreen from "./receipt components/Summary";
import AssignItems from "./receipt components/AssignItems";

type Props = NativeStackScreenProps<MainStackParamList, "NewReceipt">;

export default function NewReceiptScreen({ route, navigation }: Props) {
  const { receipt } = route.params;
  console.log(receipt);
  const [step, setStep] = useState<string>("name");
  const [names, setNames] = useState<string[]>([]);

  const handleAddName = (name: string) => {
    const n = name.trim();
    if (!n) return;
    setNames((prev) =>
      prev.some((x) => x.toLowerCase() === n.toLowerCase())
        ? prev
        : [...prev, n]
    );
  };
  const handleDeleteName = (name: string) => {
    setNames((prev) => prev.filter((n) => n !== name));
  };

  if (!receipt) {
    return (
      <View>
        <Text>Seems like there was an issue parsing that image</Text>
      </View>
    );
  } else {
    return (
      <>
        {step === "name" && (
          <AddingName
            nameList={names}
            handleAddName={handleAddName}
            handleDeleteName={handleDeleteName}
            onNext={() => {
              setStep("assign");
            }}
          />
        )}
        {step === "assign" && (
          <AssignItems
            names={names}
            items={receipt.result.items}
            onCancel={() => setStep("name")}
            onSubmit={() => setStep("final")}
            id={receipt.id}
          />
        )}
        {step === "final" && (
          <FinalScreen
            receiptId={receipt.id}
            onDone={() => navigation.navigate("Tabs")}
          />
        )}
      </>
    );
  }
}
