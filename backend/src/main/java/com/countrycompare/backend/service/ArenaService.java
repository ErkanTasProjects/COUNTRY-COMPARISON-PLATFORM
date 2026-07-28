package com.countrycompare.backend.service;

import com.countrycompare.backend.dto.*;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ArenaService {

    // In-memory store for active rooms
    private final Map<String, ArenaRoom> rooms = new ConcurrentHashMap<>();
    private final Random random = new Random();

    public ArenaRoom createRoom(ArenaCreateRequest req) {
        String code = String.format("%06d", random.nextInt(999999));
        
        ArenaPlayer p1 = new ArenaPlayer();
        p1.setPlayerId(req.getPlayerId());
        p1.setCountryCca3(req.getCountryCca3());
        p1.setFlagSvg(req.getFlagSvg());
        p1.setNameCommon(req.getNameCommon());
        p1.setHp(1000);
        p1.setMaxHp(1000);

        ArenaRoom room = new ArenaRoom();
        room.setRoomId(code);
        room.setStatus("WAITING");
        room.setPlayer1(p1);
        room.setCurrentTurn("player1");

        rooms.put(code, room);
        return room;
    }

    public ArenaRoom joinRoom(ArenaJoinRequest req) {
        ArenaRoom room = rooms.get(req.getRoomCode());
        if (room == null || !room.getStatus().equals("WAITING")) {
            return null; // Room not found or already full
        }

        ArenaPlayer p2 = new ArenaPlayer();
        p2.setPlayerId(req.getPlayerId());
        p2.setCountryCca3(req.getCountryCca3());
        p2.setFlagSvg(req.getFlagSvg());
        p2.setNameCommon(req.getNameCommon());
        p2.setHp(1000);
        p2.setMaxHp(1000);

        room.setPlayer2(p2);
        room.setStatus("PLAYING");
        return room;
    }

    public ArenaRoom getRoomState(String roomCode) {
        return rooms.get(roomCode);
    }

    public ArenaRoom performAction(ArenaActionRequest req) {
        ArenaRoom room = rooms.get(req.getRoomCode());
        if (room == null || !room.getStatus().equals("PLAYING")) return room;

        ArenaAction action = new ArenaAction();
        action.setActionType(req.getActionType());
        action.setAttackerId(req.getPlayerId());
        action.setDamage(req.getDamage());
        action.setHeal(req.getHeal());

        if (req.getPlayerId().equals(room.getPlayer1().getPlayerId())) {
            if (req.getDamage() > 0) {
                room.getPlayer2().setHp(Math.max(0, room.getPlayer2().getHp() - req.getDamage()));
            }
            if (req.getHeal() > 0) {
                room.getPlayer1().setHp(Math.min(1000, room.getPlayer1().getHp() + req.getHeal()));
            }
            action.setLogMsg(room.getPlayer1().getNameCommon() + " performed " + req.getActionType());
            room.setCurrentTurn("player2");
        } else if (req.getPlayerId().equals(room.getPlayer2().getPlayerId())) {
            if (req.getDamage() > 0) {
                room.getPlayer1().setHp(Math.max(0, room.getPlayer1().getHp() - req.getDamage()));
            }
            if (req.getHeal() > 0) {
                room.getPlayer2().setHp(Math.min(1000, room.getPlayer2().getHp() + req.getHeal()));
            }
            action.setLogMsg(room.getPlayer2().getNameCommon() + " performed " + req.getActionType());
            room.setCurrentTurn("player1");
        }

        room.setLastAction(action);

        // Check win condition
        if (room.getPlayer1().getHp() <= 0) {
            room.setStatus("FINISHED");
            room.setWinner(room.getPlayer2().getPlayerId());
        } else if (room.getPlayer2().getHp() <= 0) {
            room.setStatus("FINISHED");
            room.setWinner(room.getPlayer1().getPlayerId());
        }

        return room;
    }
}
