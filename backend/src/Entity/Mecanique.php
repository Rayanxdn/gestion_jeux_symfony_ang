<?php

namespace App\Entity;

enum Mecanique: string
{
    case COOPERATION = 'cooperation';
    case PLACEMENT_OUVRIERS = 'placement_ouvriers';
    case DECK_BUILDING = 'deck_building';
    case DRAFT = 'draft';
    case ENCHERES = 'encheres';
    case ROLE = 'role';
    case STRATEGIE = 'strategie';
    case DEDUCTION = 'deduction';
    case DES = 'des';
    case CARTES = 'cartes';
}