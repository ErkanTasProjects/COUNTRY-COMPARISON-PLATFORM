package com.countrycompare.backend.service;

import com.countrycompare.backend.dto.ChatRequest;
import com.countrycompare.backend.dto.ChatResponse;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class ChatService {

    public ChatResponse processChat(ChatRequest request) {
        String msg = request.getMessage().toLowerCase(Locale.ROOT);
        String lang = request.getLanguage() != null ? request.getLanguage().toLowerCase(Locale.ROOT) : "en";
        String cca3 = request.getCountryCode() != null ? request.getCountryCode().toUpperCase() : "UNKNOWN";

        boolean isTr = lang.startsWith("tr");

        String responseText = "";

        if (msg.contains("history") || msg.contains("tarih") || msg.contains("savaş") || msg.contains("war")) {
            if (isTr) {
                responseText = "İstihbarat Raporu: " + cca3 + " zengin bir askeri ve siyasi geçmişe sahiptir. " +
                        "Tarih boyunca bölgesel çatışmalarda kritik rol oynamış ve sınırlarını güvence altına almak için çeşitli ittifaklar kurmuştur.";
            } else {
                responseText = "Intelligence Report: " + cca3 + " has a rich military and political history. " +
                        "Throughout history, it has played a critical role in regional conflicts and formed various alliances to secure its borders.";
            }
        } else if (msg.contains("economy") || msg.contains("ekonomi") || msg.contains("gdp") || msg.contains("para")) {
            if (isTr) {
                responseText = "Ekonomik Rapor: " + cca3 + " ekonomisi sanayi, tarım ve teknoloji ihracatına dayanmaktadır. " +
                        "Son yıllarda siber altyapıya büyük yatırımlar yapılmıştır.";
            } else {
                responseText = "Economic Report: The economy of " + cca3 + " relies on industry, agriculture, and tech exports. " +
                        "Significant investments have been made in cyber infrastructure recently.";
            }
        } else if (msg.contains("geography") || msg.contains("coğrafya") || msg.contains("iklim") || msg.contains("climate")) {
            if (isTr) {
                responseText = "Coğrafi Rapor: " + cca3 + " stratejik konumu nedeniyle önemli ticaret yollarına hakimdir. " +
                        "İklimi bölgelere göre değişiklik göstermekle beraber, doğal kaynaklar açısından avantajlıdır.";
            } else {
                responseText = "Geographic Report: " + cca3 + " commands important trade routes due to its strategic location. " +
                        "While the climate varies by region, it is advantageous in terms of natural resources.";
            }
        } else {
            if (isTr) {
                responseText = "Siber Ataşe: Sorunuzu aldım. " + cca3 + " hakkında daha spesifik bir konu (tarih, ekonomi, coğrafya) sorarsanız daha detaylı bir istihbarat raporu sunabilirim.";
            } else {
                responseText = "Cyber Attache: Query received. If you ask about a more specific topic (history, economy, geography) regarding " + cca3 + ", I can provide a more detailed intelligence report.";
            }
        }

        return new ChatResponse(responseText);
    }
}
