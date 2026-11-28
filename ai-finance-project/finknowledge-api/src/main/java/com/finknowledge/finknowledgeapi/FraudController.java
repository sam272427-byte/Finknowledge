package com.finknowledge.finknowledgeapi;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = {"http://127.0.0.1:5500", "http://localhost:5500"})
public class FraudController {

    @GetMapping("/api/fraud")
    public Map<String, Object> score(
            @RequestParam(defaultValue = "5000") int amount,
            @RequestParam(defaultValue = "14") int hour,
            @RequestParam(defaultValue = "false") boolean geo) {

        int amountRisk = amount > 20000 ? 35 : amount > 5000 ? 15 : 0;
        int timingRisk = (hour < 6 || hour > 22) ? 25 : 0;
        int locationRisk = geo ? 30 : 0;
        int score = amountRisk + timingRisk + locationRisk;

        String level = score >= 60 ? "High risk. Hold for manual review."
                     : score >= 30 ? "Moderate risk. Verify with the customer."
                     : "Low risk. Approve automatically.";

        Map<String, Object> factors = new LinkedHashMap<>();
        factors.put("Amount", amountRisk);
        factors.put("Timing", timingRisk);
        factors.put("Location", locationRisk);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("score", score);
        result.put("level", level);
        result.put("factors", factors);
        return result;
    }
}