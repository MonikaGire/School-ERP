package com.schoolerp.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "timetable_slots")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TimetableSlot extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer slotNumber;
    private String slotName;
    private java.time.LocalTime startTime;
    private java.time.LocalTime endTime;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private SlotType slotType = SlotType.PERIOD;

    @Enumerated(EnumType.STRING)
    private DayOfWeek dayOfWeek;

    public enum SlotType { PERIOD, BREAK, LUNCH, ASSEMBLY }
    public enum DayOfWeek { MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY }
}
