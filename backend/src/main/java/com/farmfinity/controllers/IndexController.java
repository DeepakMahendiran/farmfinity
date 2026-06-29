package com.farmfinity.controllers;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.Map;

@RestController
public class IndexController {

    @GetMapping("/")
    public Map<String, Object> index() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Farmfinity Backend API is running successfully!");
        response.put("version", "1.0.0");
        return response;
    }

    @GetMapping("/api")
    public Map<String, Object> apiIndex() {
        return index();
    }
}
